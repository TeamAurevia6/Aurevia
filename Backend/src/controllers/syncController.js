import SyncRequest from '../models/SyncRequest.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import { emitSyncUpdate } from '../socket/sync.socket.js';
import { sendRealtimeNotification, emitUnreadCount } from '../socket/notification.socket.js';

// POST /api/connections/request - Send sync request
export const sendSyncRequest = async (req, res) => {
	try {
		const myId = req.userId;
		const user = req.user;
		const receiverId = req.body.receiverId || req.body.userId;

		if (!receiverId) {
			return res.status(400).json({ message: 'receiverId or userId is required' });
		}

		if (myId === receiverId.toString()) {
			return res.status(400).json({ message: 'Cannot sync with yourself' });
		}

		if (req.isSuspended) {
			return res.status(403).json({ message: 'Suspended accounts cannot send connection requests' });
		}

		// Check if receiver blocked this user or vice versa
		const receiver = await User.findOne({ userId: receiverId });
		if (!receiver) {
			return res.status(404).json({ message: 'Receiver user not found' });
		}

		if (receiver.blockedUsers.includes(myId) || user.blockedUsers.includes(receiverId)) {
			return res.status(403).json({ message: 'Cannot send connection request. User is blocked.' });
		}

		// Find existing request
		const existing = await SyncRequest.findOne({
			$or: [
				{ senderId: myId, receiverId: receiverId },
				{ senderId: receiverId, receiverId: myId }
			]
		});

		if (existing) {
			if (existing.status === 'accepted') {
				return res.status(400).json({ message: 'Already connected' });
			}
			if (existing.status === 'pending') {
				if (existing.senderId.toString() === receiverId.toString()) {
					return res.status(400).json({
						message: 'This user has already sent you a sync request. Please accept or reject it before sending a new one.'
					});
				}
				return res.status(400).json({ message: 'Sync request is already pending' });
			}
			// Re-open if rejected
			existing.senderId = myId;
			existing.receiverId = receiverId;
			existing.status = 'pending';
			await existing.save();
		} else {
			await SyncRequest.create({
				senderId: myId,
				receiverId,
				status: 'pending'
			});
		}

		// Emit socket connection updates
		const io = req.app.get('socketio');
		emitSyncUpdate(io, myId, receiverId, 'pending');

		// Create real-time notification
		const notif = await Notification.create({
			userId: receiverId,
			senderId: myId,
			type: 'syncRequest',
			title: 'Sync Request',
			message: `${user.name} wants to sync with you.`,
			relatedId: myId,
		});

		sendRealtimeNotification(io, receiverId, {
			...notif.toObject(),
			sender: {
				id: user.userId,
				name: user.name,
				avatar: user.profileImage,
				designation: user.designation,
			}
		});

		res.status(200).json({ success: true, message: 'Sync request sent!' });
	} catch (error) {
		console.error('Error sending sync request:', error.message);
		res.status(500).json({ message: 'Server error' });
	}
};

// POST /api/connections/respond - Respond to sync request (accept, reject, unsync, block)
export const respondSyncRequest = async (req, res) => {
	try {
		const myId = req.userId;
		const user = req.user;
		const { action } = req.body;
		const senderId = req.body.senderId || req.body.requestId;

		if (!senderId || !action) {
			return res.status(400).json({ message: 'senderId/requestId and action are required' });
		}

		if (req.isSuspended) {
			return res.status(403).json({ message: 'Suspended accounts cannot modify connection states' });
		}

		const partnerId = senderId.toString();

		const io = req.app.get('socketio');

		if (action === 'accept') {
			const request = await SyncRequest.findOne({
				senderId: partnerId,
				receiverId: myId,
				status: 'pending'
			});

			if (!request) {
				return res.status(404).json({ message: 'Pending connection request not found' });
			}

			request.status = 'accepted';
			await request.save();

			// Mark corresponding syncRequest notifications as accepted/handled
			await Notification.updateMany(
				{ userId: myId, senderId: partnerId, type: 'syncRequest', handled: { $ne: true } },
				{ $set: { handled: true, handledAction: 'accept', isRead: true } }
			);

			// Accept reciprocal request if it exists
			const reciprocal = await SyncRequest.findOne({
				senderId: myId,
				receiverId: partnerId,
				status: 'pending'
			});
			if (reciprocal) {
				reciprocal.status = 'accepted';
				await reciprocal.save();
			}

			// Add to connections arrays
			await User.updateOne({ userId: myId }, { $addToSet: { connections: partnerId } });
			await User.updateOne({ userId: partnerId }, { $addToSet: { connections: myId } });

			// Emit socket update
			emitSyncUpdate(io, myId, partnerId, 'connected');

			// Create accept notification
			const notif = await Notification.create({
				userId: partnerId,
				senderId: myId,
				type: 'syncAccepted',
				title: 'Sync Accepted',
				message: ' accepted your sync request.',
				relatedId: myId,
			});

			sendRealtimeNotification(io, partnerId, {
				...notif.toObject(),
				sender: {
					id: user.userId,
					name: user.name,
					avatar: user.profileImage,
					designation: user.designation,
				}
			});

			return res.status(200).json({ success: true, message: 'Sync accepted!', action: 'accept' });
		}

		if (action === 'reject') {
			await SyncRequest.deleteOne({
				senderId: partnerId,
				receiverId: myId,
				status: 'pending'
			});

			// Only delete unhandled syncRequest notifications between the two users
			await Notification.deleteMany({
				$or: [
					{ userId: myId, senderId: partnerId, type: 'syncRequest', handled: { $ne: true } },
					{ userId: partnerId, senderId: myId, type: 'syncRequest', handled: { $ne: true } }
				]
			});

			await emitUnreadCount(io, myId);
			await emitUnreadCount(io, partnerId);

			emitSyncUpdate(io, myId, partnerId, 'none');
			return res.status(200).json({ success: true, message: 'Sync rejected!', action: 'reject' });
		}

		if (action === 'unsync') {
			await SyncRequest.deleteOne({
				$or: [
					{ senderId: myId, receiverId: partnerId },
					{ senderId: partnerId, receiverId: myId }
				]
			});

			// Remove from connections
			await User.updateOne({ userId: myId }, { $pull: { connections: partnerId } });
			await User.updateOne({ userId: partnerId }, { $pull: { connections: myId } });

			emitSyncUpdate(io, myId, partnerId, 'none');
			return res.status(200).json({ success: true, message: 'Unsynced!', action: 'unsync' });
		}

		if (action === 'block') {
			// Add to blockedUsers
			await User.updateOne({ userId: myId }, { $addToSet: { blockedUsers: partnerId } });
			
			// Remove any active connections
			await SyncRequest.deleteOne({
				$or: [
					{ senderId: myId, receiverId: partnerId },
					{ senderId: partnerId, receiverId: myId }
				]
			});
			await User.updateOne({ userId: myId }, { $pull: { connections: partnerId } });
			await User.updateOne({ userId: partnerId }, { $pull: { connections: myId } });

			emitSyncUpdate(io, myId, partnerId, 'blocked');
			return res.status(200).json({ success: true, message: 'User blocked!', action: 'block' });
		}

		if (action === 'unblock') {
			// Remove from blockedUsers
			await User.updateOne({ userId: myId }, { $pull: { blockedUsers: partnerId } });
			emitSyncUpdate(io, myId, partnerId, 'none');
			return res.status(200).json({ success: true, message: 'User unblocked!', action: 'unblock' });
		}

		res.status(400).json({ message: 'Invalid action type' });
	} catch (error) {
		console.error('Error responding to sync request:', error.message);
		res.status(500).json({ message: 'Server error' });
	}
};

// GET /api/connections/synced - Get all connected/synced users for creator/host suggestions
export const getSyncedUsers = async (req, res) => {
	try {
		const myId = req.userId;

		// Find all accepted sync requests involving the current user
		const connections = await SyncRequest.find({
			status: 'accepted',
			$or: [{ senderId: myId }, { receiverId: myId }]
		}).lean();

		// Gather user IDs of the synced contacts
		const partnerIds = connections.map(conn => 
			conn.senderId === myId ? conn.receiverId : conn.senderId
		);

		// Fetch the full profiles of these connected users
		const syncedUsersList = await User.find({
			userId: { $in: partnerIds },
			status: { $nin: ['deleted', 'banned'] },
			hasAcceptedTerms: true
		}).lean();

		const mapped = syncedUsersList.map(u => ({
			id: u.userId,
			userId: u.userId,
			name: u.name,
			role: u.role,
			avatar: u.profileImage,
			info: u.designation || u.bio || (u.role === 'alumni' ? 'Alumni Host' : 'Student Lead'),
		}));

		res.status(200).json(mapped);
	} catch (error) {
		console.error('Error fetching synced users:', error.message);
		res.status(500).json({ message: 'Server error' });
	}
};
