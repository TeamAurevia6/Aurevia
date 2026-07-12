import { onlineUsers } from './presence.socket.js';

export default function registerChatHandlers(io, socket) {
	socket.on('message', (data) => {
		try {
			const { senderId, receiverId, text, attachment, _id } = data;
			if (!senderId || !receiverId) return;

			const receiverSockets = onlineUsers.get(receiverId.toString());
			if (receiverSockets) {
				const payload = {
					_id: _id || `rt-${Date.now()}`,
					senderId: senderId.toString(),
					receiverId: receiverId.toString(),
					text: text || '',
					attachment: attachment || null,
					createdAt: new Date().toISOString(),
					isSeen: false,
				};
				receiverSockets.forEach((socketId) => {
					io.to(socketId).emit('message', payload);
				});
			}
		} catch (error) {
			console.error('Socket message error:', error);
		}
	});

	socket.on('read-receipt', (data) => {
		try {
			const { senderId, receiverId } = data;
			if (!senderId || !receiverId) return;

			const senders = [senderId.toString(), receiverId.toString()];
			senders.forEach((uid) => {
				const sockets = onlineUsers.get(uid);
				if (sockets) {
					sockets.forEach((sid) => {
						io.to(sid).emit('read-receipt', { senderId, receiverId });
					});
				}
			});
		} catch (error) {
			console.error('Socket read-receipt error:', error);
		}
	});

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
}
