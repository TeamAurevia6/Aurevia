import registerPresenceHandlers from './presence.socket.js';
import registerChatHandlers from './chat.socket.js';
import registerNotificationHandlers from './notification.socket.js';
import registerSyncHandlers from './sync.socket.js';
import registerPostHandlers from './post.socket.js';
import registerEventHandlers from './event.socket.js';

export const initSocket = (io, app) => {
	if (app) {
		app.set('socketio', io);
	}

	io.on('connection', (socket) => {
		console.log(`🔌 Client connected to unified Socket.IO server: ${socket.id}`);

		// Register modules
		registerPresenceHandlers(io, socket);
		registerChatHandlers(io, socket);
		registerNotificationHandlers(io, socket);
		registerSyncHandlers(io, socket);
		registerPostHandlers(io, socket);
		registerEventHandlers(io, socket);
	});
};
