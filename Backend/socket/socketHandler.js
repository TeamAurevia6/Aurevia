const Message = require('../models/Message');

/**
 * Socket.io handler for real-time chat.
 *
 * Tracks online users and relays messages/typing events
 * between connected clients in real-time.
 *
 * Supports multiple browser sessions (tabs) per user using a Set of socket IDs.
 */

// Map: userId -> Set of socketIds
const onlineUsers = new Map();

const initSocketHandlers = (io, app) => {
	if (app) {
		app.set('socketio', io);
		app.set('onlineUsers', onlineUsers);
	}

	io.on('connection', (socket) => {
		console.log(`🔌 Socket connected: ${socket.id}`);

		// Helper function to handle user coming online
		const handleUserOnline = (userId) => {
			if (!userId) return;

			const uid = userId.toString();
			let wasOffline = false;

			if (!onlineUsers.has(uid)) {
				onlineUsers.set(uid, new Set());
				wasOffline = true;
			}
			onlineUsers.get(uid).add(socket.id);
			socket.userId = uid;

			console.log(
				`👤 User ${uid} online (session: ${socket.id}). Total sessions: ${onlineUsers.get(uid).size}`,
			);

			// Broadcast the updated online-users list to ALL clients
			io.emit('online-users', Array.from(onlineUsers.keys()));

			// Only broadcast presence change if the user transitioned from offline to online
			if (wasOffline) {
				const payload = { userId: uid, status: 'online' };
				io.emit('presence_updated', payload);
				io.emit('user-status', payload);
				io.emit('user', payload);
			}
		};

		// Helper function to handle user going offline
		const handleUserOffline = () => {
			const uid = socket.userId;
			if (uid && onlineUsers.has(uid)) {
				const userSockets = onlineUsers.get(uid);
				userSockets.delete(socket.id);

				console.log(
					`🔴 Session disconnected for user ${uid}. Remaining sessions: ${userSockets.size}`,
				);

				if (userSockets.size === 0) {
					onlineUsers.delete(uid);
					console.log(`🔴 User ${uid} is now completely offline`);

					// Broadcast updated online list
					io.emit('online-users', Array.from(onlineUsers.keys()));

					// Broadcast presence change
					const payload = { userId: uid, status: 'offline' };
					io.emit('presence_updated', payload);
					io.emit('user-status', payload);
					io.emit('user', payload);
				}
			}
		};

		// ── Join & Online status ──────────────────────────────────
		socket.on('join', handleUserOnline);
		socket.on('user_online', handleUserOnline);

		// ── Offline & Disconnect ──────────────────────────────────
		socket.on('user_offline', handleUserOffline);
		socket.on('disconnect', handleUserOffline);

		// ── Get Online Users ──────────────────────────────────────
		socket.on('get_online_users', (callback) => {
			const usersList = Array.from(onlineUsers.keys());
			console.log(
				`📋 User ${socket.userId || 'unknown'} requested online users list. Count: ${usersList.length}`,
			);
			if (typeof callback === 'function') {
				callback(usersList);
			} else {
				socket.emit('online-users', usersList);
			}
		});

		// ── Message ──────────────────────────────────────────────
		socket.on('message', (data) => {
			try {
				const { senderId, receiverId, text, attachment } = data;

				if (!senderId || !receiverId) return;

				// Relay to all receiver sessions if they're online
				const receiverSockets = onlineUsers.get(receiverId.toString());
				if (receiverSockets) {
					const payload = {
						senderId: senderId.toString(),
						receiverId: receiverId.toString(),
						text: text || '',
						attachment: attachment || null,
						createdAt: new Date().toISOString(),
						isSeen: false,
						_id: `rt-${Date.now()}`,
					};
					receiverSockets.forEach((socketId) => {
						io.to(socketId).emit('message', payload);
					});
				}
			} catch (error) {
				console.error('Socket message relay error:', error);
			}
		});

		// ── Read Receipt ─────────────────────────────────────────
		socket.on('read-receipt', (data) => {
			try {
				const { senderId, receiverId } = data;
				if (!senderId || !receiverId) return;

				// Relay to all sender sessions
				const senderSockets = onlineUsers.get(senderId.toString());
				if (senderSockets) {
					senderSockets.forEach((socketId) => {
						io.to(socketId).emit('read-receipt', {
							senderId,
							receiverId,
						});
					});
				}

				// Relay to all receiver sessions (including this one to sync sidebar)
				const receiverSockets = onlineUsers.get(receiverId.toString());
				if (receiverSockets) {
					receiverSockets.forEach((socketId) => {
						io.to(socketId).emit('read-receipt', {
							senderId,
							receiverId,
						});
					});
				}
			} catch (error) {
				console.error('Socket read-receipt error:', error);
			}
		});

		// ── Typing ───────────────────────────────────────────────
		socket.on('typing', (data) => {
			const { senderId, receiverId, isTyping } = data;
			if (!receiverId) return;

			const receiverSockets = onlineUsers.get(receiverId.toString());
			if (receiverSockets) {
				receiverSockets.forEach((socketId) => {
					io.to(socketId).emit('typing', {
						senderId: senderId?.toString(),
						isTyping,
					});
				});
			}
		});
	});
};

module.exports = initSocketHandlers;
