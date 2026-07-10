import Message from '../models/Message.js';
import User from '../models/User.js';

// Helper function to emit to a user's active sockets
const emitToUser = (
	io,
	onlineUsers,
	userId,
	eventName,
	data,
	excludeSocketId = null,
) => {
	if (!io || !onlineUsers) return;
	const userSockets = onlineUsers.get(userId.toString());
	if (userSockets) {
		userSockets.forEach((socketId) => {
			if (socketId !== excludeSocketId) {
				io.to(socketId).emit(eventName, data);
			}
		});
	}
};

/**
 * GET /api/chats/:userId/messages
 * Fetch conversation history between the authenticated user and the target userId.
 * Returns messages sorted by creation date (oldest first).
 */
export const getMessages = async (req, res) => {
	try {
		const currentUserId = req.userId;
		const { userId } = req.params;

		// Check if either user blocked the other
		const myRecord = await User.findOne({ userId: currentUserId }).lean();
		const targetRecord = await User.findOne({ userId }).lean();
		if (
			myRecord?.blockedUsers?.includes(userId) ||
			targetRecord?.blockedUsers?.includes(currentUserId)
		) {
			return res.status(200).json([]); // Return empty list when blocked
		}

		const messages = await Message.find({
			$or: [
				{ senderId: currentUserId, receiverId: userId },
				{ senderId: userId, receiverId: currentUserId },
			],
		})
			.sort({ createdAt: 1 })
			.lean();

		res.status(200).json(messages);
	} catch (error) {
		console.error('getMessages error:', error);
		res.status(500).json({ message: 'Failed to fetch messages' });
	}
};

/**
 * POST /api/chats/message
 * Save a new message to the database.
 * Expects: { senderId, receiverId, text, attachment, socketId }
 */
export const sendMessage = async (req, res) => {
	try {
		const { senderId, receiverId, text, attachment, socketId } = req.body;

		if (!senderId || !receiverId) {
			return res
				.status(400)
				.json({ message: 'senderId and receiverId are required' });
		}

		if (!text && !attachment) {
			return res
				.status(400)
				.json({ message: 'Message must have text or attachment' });
		}

		if (req.isSuspended) {
			return res.status(403).json({ message: 'Suspended accounts cannot send messages (Spectator Mode)' });
		}

		// Check if either user blocked the other
		const myRecord = await User.findOne({ userId: senderId }).lean();
		const targetRecord = await User.findOne({ userId: receiverId }).lean();
		if (
			myRecord?.blockedUsers?.includes(receiverId) ||
			targetRecord?.blockedUsers?.includes(senderId)
		) {
			return res.status(403).json({ message: 'Cannot send message. User is blocked.' });
		}

		const message = await Message.create({
			senderId,
			receiverId,
			text: text || '',
			attachment: attachment || null,
			isSeen: false,
		});

		// Real-time emission via Socket.io
		const io = req.app.get('socketio');
		const onlineUsers = req.app.get('onlineUsers');
		if (io && onlineUsers) {
			// Emit to receiver's sessions
			emitToUser(io, onlineUsers, receiverId, 'message', message);
			// Emit to sender's other sessions (excluding the current tab)
			emitToUser(io, onlineUsers, senderId, 'message', message, socketId);
		}

		res.status(201).json(message);
	} catch (error) {
		console.error('sendMessage error:', error);
		res.status(500).json({ message: 'Failed to send message' });
	}
};

/**
 * PATCH /api/chats/:userId/mark-seen
 * Mark all messages from userId to the current user as seen.
 */
export const markSeen = async (req, res) => {
	try {
		const currentUserId = req.userId;
		const { userId } = req.params;

		// Check if there are actually any unread messages to prevent redundant updates/emits
		const unreadCount = await Message.countDocuments({
			senderId: userId,
			receiverId: currentUserId,
			isSeen: false,
		});

		if (unreadCount > 0) {
			await Message.updateMany(
				{
					senderId: userId,
					receiverId: currentUserId,
					isSeen: false,
				},
				{ $set: { isSeen: true } },
			);

			// Emit read receipt event via Socket.io
			const io = req.app.get('socketio');
			const onlineUsers = req.app.get('onlineUsers');
			if (io && onlineUsers) {
				// Relay to sender (userId) sessions so they see "Seen"
				emitToUser(io, onlineUsers, userId, 'read-receipt', {
					senderId: userId.toString(),
					receiverId: currentUserId.toString(),
				});

				// Relay to other receiver (currentUserId) sessions
				emitToUser(io, onlineUsers, currentUserId, 'read-receipt', {
					senderId: userId.toString(),
					receiverId: currentUserId.toString(),
				});
			}
		}

		res.status(200).json({ success: true });
	} catch (error) {
		console.error('markSeen error:', error);
		res.status(500).json({ message: 'Failed to mark messages as seen' });
	}
};

/**
 * PATCH /api/chats/read-all
 * Mark ALL incoming messages to the current user as seen.
 */
export const readAll = async (req, res) => {
	try {
		const currentUserId = req.userId;

		const unreadMessages = await Message.find({
			receiverId: currentUserId,
			isSeen: false,
		}).lean();

		if (unreadMessages.length > 0) {
			await Message.updateMany(
				{
					receiverId: currentUserId,
					isSeen: false,
				},
				{ $set: { isSeen: true } },
			);

			// Find unique senders to emit read receipts for
			const senderIds = [
				...new Set(unreadMessages.map((m) => m.senderId.toString())),
			];
			const io = req.app.get('socketio');
			const onlineUsers = req.app.get('onlineUsers');

			if (io && onlineUsers) {
				senderIds.forEach((senderId) => {
					// Relay to sender (senderId) sessions
					emitToUser(io, onlineUsers, senderId, 'read-receipt', {
						senderId,
						receiverId: currentUserId.toString(),
					});

					// Relay to other receiver (currentUserId) sessions to clear counters
					emitToUser(io, onlineUsers, currentUserId, 'read-receipt', {
						senderId,
						receiverId: currentUserId.toString(),
					});
				});
			}
		}

		res.status(200).json({ success: true });
	} catch (error) {
		console.error('readAll error:', error);
		res.status(500).json({ message: 'Failed to mark all as read' });
	}
};

/**
 * GET /api/chats/conversations
 * Fetch conversation history summaries (latest message + unread count) for the authenticated user.
 */
export const getConversations = async (req, res) => {
	try {
		const currentUserId = req.userId;

		const messages = await Message.aggregate([
			{
				$match: {
					$or: [
						{ senderId: currentUserId },
						{ receiverId: currentUserId },
					],
				},
			},
			{
				$sort: { createdAt: -1 },
			},
			{
				$group: {
					_id: {
						$cond: [
							{ $eq: ['$senderId', currentUserId] },
							'$receiverId',
							'$senderId',
						],
					},
					latestMessage: { $first: '$$ROOT' },
					unreadCount: {
						$sum: {
							$cond: [
								{
									$and: [
										{ $eq: ['$receiverId', currentUserId] },
										{ $eq: ['$isSeen', false] },
									],
								},
								1,
								0,
							],
						},
					},
				},
			},
		]);

		const myRecord = await User.findOne({ userId: currentUserId }).lean();
		const blockedUsers = myRecord?.blockedUsers || [];
		const usersWhoBlockedMe = await User.find({ blockedUsers: currentUserId }).distinct('userId');
		const allExcludedUserIds = [...new Set([...blockedUsers, ...usersWhoBlockedMe])];

		const conversations = {};
		messages.forEach((item) => {
			if (item._id && !allExcludedUserIds.includes(item._id.toString())) {
				conversations[item._id] = {
					latestMessage: item.latestMessage,
					unreadCount: item.unreadCount,
				};
			}
		});

		res.status(200).json(conversations);
	} catch (error) {
		console.error('getConversations error:', error);
		res.status(500).json({ message: 'Failed to fetch conversations' });
	}
};

/**
 * GET /api/chats/unread-count
 * Get the total count of unread messages for the current user.
 */
export const getUnreadCount = async (req, res) => {
	try {
		const currentUserId = req.userId;
		const myRecord = await User.findOne({ userId: currentUserId }).lean();
		const blockedUsers = myRecord?.blockedUsers || [];
		const usersWhoBlockedMe = await User.find({ blockedUsers: currentUserId }).distinct('userId');
		const allExcludedUserIds = [...new Set([...blockedUsers, ...usersWhoBlockedMe])];

		const uniqueSenders = await Message.distinct('senderId', {
			receiverId: currentUserId,
			senderId: { $nin: allExcludedUserIds },
			isSeen: false,
		});
		res.status(200).json({ count: uniqueSenders.length });
	} catch (error) {
		console.error('getUnreadCount error:', error);
		res.status(500).json({ message: 'Failed to fetch unread count' });
	}
};

/**
 * PATCH /api/chats/mute
 * Toggle mute notifications placeholder.
 */
export const muteNotifications = async (req, res) => {
	try {
		res.status(200).json({ success: true, muted: true });
	} catch (error) {
		console.error('muteNotifications error:', error);
		res.status(500).json({ message: 'Failed to update mute setting' });
	}
};

/**
 * GET /api/chats/search?q=query
 * Search users placeholder.
 */
export const searchUsers = async (req, res) => {
	try {
		res.status(200).json([]);
	} catch (error) {
		console.error('searchUsers error:', error);
		res.status(500).json({ message: 'Search failed' });
	}
};
