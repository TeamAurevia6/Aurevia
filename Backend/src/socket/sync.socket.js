import { onlineUsers } from './presence.socket.js';

export const emitSyncUpdate = (io, userId, partnerId, status) => {
	if (!io) return;
	
	const notifyUser = (uid, payload) => {
		const sockets = onlineUsers.get(uid.toString());
		if (sockets) {
			sockets.forEach((sid) => {
				io.to(sid).emit('sync_update', payload);
				io.to(sid).emit('connection_change', payload);
			});
		}
	};

	// Notify both users of the update so that their frontend buttons update instantly
	if (status === 'pending') {
		notifyUser(userId, { partnerId: partnerId.toString(), status: 'requested' });
		notifyUser(partnerId, { partnerId: userId.toString(), status: 'pending' });
	} else {
		notifyUser(userId, { partnerId: partnerId.toString(), status });
		notifyUser(partnerId, { partnerId: userId.toString(), status });
	}
};

export default function registerSyncHandlers(io, socket) {
	// Custom sync socket handlers if needed
}
