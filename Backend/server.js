const dns = require('dns');

require('dotenv').config();

if (process.env.CUSTOM_DNS === 'true') {
	dns.setServers(['1.1.1.1', '1.0.0.1']); // Cloudflare DNS servers
}

const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const path = require('path');

const connectDB = require('./config/db');
const chatRoutes = require('./routes/chatRoutes');
const initSocketHandlers = require('./socket/socketHandler');

// ── Initialize Express & HTTP Server ─────────────────────────────
const app = express();
const server = http.createServer(app);

// ── CORS Configuration ──────────────────────────────────────────
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

app.use(
	cors({
		origin: [CLIENT_URL, 'http://localhost:5173', 'http://localhost:3000'],
		methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
		credentials: true,
	}),
);

// ── Body Parsing ─────────────────────────────────────────────────
// Increase limit for base64 file attachments
app.use(express.json({ limit: '100mb' }));
app.use(express.urlencoded({ extended: true, limit: '100mb' }));

// ── Static Files (uploaded attachments) ──────────────────────────
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ── API Routes ───────────────────────────────────────────────────
app.use('/api/chats', chatRoutes);

// ── Health Check ─────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
	res.status(200).json({
		status: 'OK',
		message: 'Aurevia Chat Backend is running',
		timestamp: new Date().toISOString(),
	});
});

// ── Socket.io Setup ──────────────────────────────────────────────
const io = new Server(server, {
	cors: {
		origin: [CLIENT_URL, 'http://localhost:5173', 'http://localhost:3000'],
		methods: ['GET', 'POST'],
		credentials: true,
	},
	maxHttpBufferSize: 100 * 1024 * 1024, // 100MB for file attachments
});

// Initialize socket event handlers
initSocketHandlers(io, app);

// ── Connect to MongoDB & Start Server ────────────────────────────
const PORT = process.env.PORT || 5000;

connectDB()
	.then(() => {
		server.listen(PORT, () => {
			console.log(`\n🚀 Aurevia Backend Server running on port ${PORT}`);
			console.log(`📡 Socket.io ready for connections`);
			console.log(`🔗 API: http://localhost:${PORT}/api`);
			console.log(`❤️  Health: http://localhost:${PORT}/api/health\n`);
		});
	})
	.catch((err) => {
		console.error('Failed to start server:', err);
		process.exit(1);
	});
