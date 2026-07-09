export const onlineUsers = new Map(); // Map: userId -> Set of socketIds

export default function registerPresenceHandlers(io, socket) {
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

		console.log(`👤 User ${uid} connected session: ${socket.id}. Total sessions: ${onlineUsers.get(uid).size}`);

		// Broadcast updated list to all clients
		io.emit('online-users', Array.from(onlineUsers.keys()));

		// Emit to Admin Dashboard if any admin is listening
		io.emit('admin_dashboard_stats', {
			activeUsersCount: onlineUsers.size
		});

		if (wasOffline) {
			const payload = { userId: uid, status: 'online' };
			io.emit('presence_updated', payload);
			io.emit('user-status', payload);
			io.emit('user', payload);
		}
	};

	const handleUserOffline = () => {
		const uid = socket.userId;
		if (uid && onlineUsers.has(uid)) {
			const userSockets = onlineUsers.get(uid);
			userSockets.delete(socket.id);

			console.log(`🔴 Session disconnected for user ${uid}. Remaining sessions: ${userSockets.size}`);

			if (userSockets.size === 0) {
				onlineUsers.delete(uid);
				console.log(`🔴 User ${uid} is completely offline`);

				io.emit('online-users', Array.from(onlineUsers.keys()));
				io.emit('admin_dashboard_stats', {
					activeUsersCount: onlineUsers.size
				});

				const payload = { userId: uid, status: 'offline' };
				io.emit('presence_updated', payload);
				io.emit('user-status', payload);
				io.emit('user', payload);
			}
		}
	};

	socket.on('join', handleUserOnline);
	socket.on('user_online', handleUserOnline);
	socket.on('user_offline', handleUserOffline);
	socket.on('disconnect', handleUserOffline);

	socket.on('get_online_users', (callback) => {
		const usersList = Array.from(onlineUsers.keys());
		if (typeof callback === 'function') {
			callback(usersList);
		} else {
			socket.emit('online-users', usersList);
		}
	});
}
