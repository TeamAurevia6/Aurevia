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
			.lean();

		const populated = await Promise.all(
			notifs.map(async (n) => {
				const sender = await User.findOne({ userId: n.senderId }).lean();
				const uiType = mapNotificationType(n.type);

				let handled = n.handled || false;
				let handledAction = n.handledAction || null;
				let acceptedByPartner = false;

				if (n.type === 'syncRequest') {
					if (!handled) {
						const request = await SyncRequest.findOne({
							senderId: n.senderId,
							receiverId: myId
						});
						if (request && request.status === 'accepted') {
							handled = true;
							handledAction = 'accept';
							await Notification.updateOne({ _id: n._id }, { $set: { handled: true, handledAction: 'accept' } });
						} else if (request && request.status === 'rejected') {
							handled = true;
							handledAction = 'reject';
							await Notification.updateOne({ _id: n._id }, { $set: { handled: true, handledAction: 'reject' } });
						} else {
							const recRequest = await SyncRequest.findOne({
								senderId: myId,
								receiverId: n.senderId
							});
							if (recRequest && recRequest.status === 'accepted') {
								handled = true;
								handledAction = 'accept';
								await Notification.updateOne({ _id: n._id }, { $set: { handled: true, handledAction: 'accept' } });
							}
						}
					}

					if (handled && handledAction === 'accept') {
						const acceptedNotif = await Notification.findOne({
							userId: myId,
							senderId: n.senderId,
							type: 'syncAccepted'
						});
						if (acceptedNotif) {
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
			})
		);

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
