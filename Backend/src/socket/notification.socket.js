import { onlineUsers } from './presence.socket.js';
import Notification from '../models/Notification.js';

export const emitUnreadCount = async (io, userId) => {
	if (!io || !userId) return;
	try {
		const uid = userId.toString();
		const count = await Notification.countDocuments({ userId: uid, isRead: false });
		const userSockets = onlineUsers.get(uid);
		if (userSockets) {
			userSockets.forEach((socketId) => {
				io.to(socketId).emit('unread_count_update', { count });
			});
		}
	} catch (err) {
		console.error('Error emitting unread count:', err);
	}
};

export const sendRealtimeNotification = async (io, userId, notification) => {
	if (!io || !userId) return;
	const uid = userId.toString();
	const userSockets = onlineUsers.get(uid);
	if (userSockets) {
		const payload = {
			_id: notification._id || notification.id,
			id: notification.id || notification._id,
			userId: uid,
			senderId: notification.senderId,
			type: notification.type,
			title: notification.title || '',
			message: notification.message,
			rejectionReason: notification.rejectionReason || '',
			relatedId: notification.relatedId || null,
			isRead: notification.isRead || false,
			createdAt: notification.createdAt || new Date().toISOString(),
			sender: notification.sender || null,
		};
		userSockets.forEach((socketId) => {
			io.to(socketId).emit('notification', payload);
			io.to(socketId).emit('new-notification', payload);
		});
	}
	// Emit the updated unread count in real-time
	await emitUnreadCount(io, uid);
};

export default function registerNotificationHandlers(io, socket) {
	// Custom client-side socket subscriptions can be mapped here
}
