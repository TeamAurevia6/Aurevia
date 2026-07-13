import Notification from '../models/Notification.js';
import User from '../models/User.js';
import SyncRequest from '../models/SyncRequest.js';
import { emitUnreadCount } from '../socket/notification.socket.js';

// Helper to map DB notification types to UI friendly types
const mapNotificationType = (type) => {
	switch (type) {
		case 'syncRequest': return 'sync_request';
		case 'postLike': return 'post_like';
		case 'postComment': return 'comment';
		case 'commentLike': return 'comment_like';
		case 'tagged': return 'post_tag';
		case 'eventApproved': return 'event_alert';
		case 'eventRejected': return 'event_alert';
		case 'eventReminder': return 'event_reminder';
		case 'postPublished': return 'post_published';
		default: return type;
	}
};

// GET /api/notifications - Get timeline notifications
export const getNotifications = async (req, res) => {
	try {
		const myId = req.userId;
		
		const notifs = await Notification.find({ userId: myId })
			.sort({ createdAt: -1 })
			.limit(50) // limit to top 50 notifications for speed and performance
			.lean();

		if (notifs.length === 0) {
			return res.status(200).json([]);
		}

		// 1. Batch fetch all unique senders
		const senderIds = Array.from(new Set(notifs.map(n => n.senderId).filter(Boolean)));
		const users = await User.find({ userId: { $in: senderIds } }).lean();
		const userMap = new Map(users.map(u => [u.userId, u]));

		// 2. Batch fetch all sync requests for current user to resolve handles in memory
		const syncRequests = await SyncRequest.find({
			$or: [{ senderId: myId }, { receiverId: myId }]
		}).lean();

		// Create lookup maps for sync requests
		const acceptedSet = new Set();
		const rejectedSet = new Set();

		syncRequests.forEach(r => {
			const otherId = r.senderId === myId ? r.receiverId : r.senderId;
			if (r.status === 'accepted') {
				acceptedSet.add(otherId);
			} else if (r.status === 'rejected') {
				rejectedSet.add(otherId);
			}
		});

		// 3. Batch fetch syncAccepted notifications for current user to avoid N+1 findOne calls
		const acceptedNotifications = await Notification.find({
			userId: myId,
			type: 'syncAccepted'
		}).select('senderId').lean();
		const acceptedSenderIds = new Set(acceptedNotifications.map(an => an.senderId));

		// Collect database updates to run them in a single bulk operation at the end
		const updates = [];

		const populated = notifs.map((n) => {
			const sender = userMap.get(n.senderId);
			const uiType = mapNotificationType(n.type);

			let handled = n.handled || false;
			let handledAction = n.handledAction || null;
			let acceptedByPartner = false;

			if (n.type === 'syncRequest') {
				if (!handled) {
					if (acceptedSet.has(n.senderId)) {
						handled = true;
						handledAction = 'accept';
						updates.push({
							updateOne: {
								filter: { _id: n._id },
								update: { $set: { handled: true, handledAction: 'accept' } }
							}
						});
					} else if (rejectedSet.has(n.senderId)) {
						handled = true;
						handledAction = 'reject';
						updates.push({
							updateOne: {
								filter: { _id: n._id },
								update: { $set: { handled: true, handledAction: 'reject' } }
							}
						});
					}
				}

				if (handled && handledAction === 'accept') {
					if (acceptedSenderIds.has(n.senderId)) {
						acceptedByPartner = true;
					}
				}
			}

			return {
				...n,
				id: n._id,
				_id: n._id,
				type: uiType,
				sender: sender ? {
					id: sender.userId,
					name: sender.name,
					avatar: sender.profileImage || null,
					designation: sender.designation || 'Aurevia Member',
				} : (n.senderId === 'admin' || n.senderId === 'system' || n.type?.startsWith('eventApprove') || n.type?.startsWith('eventReject') ? {
					id: 'admin',
					name: 'System Admin',
					avatar: null,
					designation: 'Aurevia Administrator',
				} : null),
				requestId: n.type === 'syncRequest' ? n.relatedId : null,
				_handled: handled,
				_handledAction: handledAction,
				acceptedByPartner,
				relatedPostId: ['postLike', 'postComment', 'commentLike', 'tagged', 'postPublished'].includes(n.type) ? n.relatedId : null,
				relatedCommentId: ['postComment', 'commentLike'].includes(n.type) ? n.relatedId : null,
				relatedEventId: ['eventApproved', 'eventReminder'].includes(n.type) ? n.relatedId : null,
			};
		});

		// Run all updates in background
		if (updates.length > 0) {
			Notification.bulkWrite(updates).catch(err => {
				console.error("Error bulk writing notifications handled status:", err);
			});
		}

		res.status(200).json(populated);
	} catch (error) {
		console.error('Error getting notifications:', error.message);
		res.status(500).json({ message: 'Server error' });
	}
};

// GET /api/notifications/unread-count - Get total unread alerts
export const getUnreadCount = async (req, res) => {
	try {
		const myId = req.userId;
		const count = await Notification.countDocuments({ userId: myId, isRead: false });
		res.status(200).json({ count });
	} catch (error) {
		console.error('Error getting unread count:', error.message);
		res.status(500).json({ message: 'Server error' });
	}
};

// PATCH /api/notifications/mark-all-read - Clear unread badges
export const markAllRead = async (req, res) => {
	try {
		const myId = req.userId;
		await Notification.updateMany({ userId: myId, isRead: false }, { $set: { isRead: true } });
		
		const io = req.app.get('socketio');
		await emitUnreadCount(io, myId);

		res.status(200).json({ success: true, message: 'All notifications marked as read' });
	} catch (error) {
		console.error('Error marking all read:', error.message);
		res.status(500).json({ message: 'Server error' });
	}
};

// PATCH /api/notifications/clear-all - Clear notification feed
export const clearAll = async (req, res) => {
	try {
		const myId = req.userId;
		await Notification.deleteMany({ userId: myId });
		
		const io = req.app.get('socketio');
		await emitUnreadCount(io, myId);

		res.status(200).json({ success: true, message: 'All notifications cleared' });
	} catch (error) {
		console.error('Error clearing notifications:', error.message);
		res.status(500).json({ message: 'Server error' });
	}
};

// PATCH /api/notifications/:id/read - Read single notification
export const markRead = async (req, res) => {
	try {
		const { id } = req.params;
		const myId = req.userId;

		await Notification.updateOne({ _id: id, userId: myId }, { $set: { isRead: true } });
		
		const io = req.app.get('socketio');
		await emitUnreadCount(io, myId);

		res.status(200).json({ success: true });
	} catch (error) {
		console.error('Error marking notification read:', error.message);
		res.status(500).json({ message: 'Server error' });
	}
};
