import dns from 'dns';

import dotenv from 'dotenv';
dotenv.config();

if (process.env.CUSTOM_DNS === 'true') {
	dns.setServers(['1.1.1.1', '1.0.0.1']); // Cloudflare DNS servers
}

import express from 'express';
import http from 'http'
import { Server } from 'socket.io';
import cors from 'cors'

import connectDB from './config/db.js'
import chatRoutes from './routes/chatRoutes.js'
import userRoutes from './routes/userRoutes.js'
import adminRoutes from './routes/adminRoutes.js'
import { seedDatabase } from './config/seeder.js'
import { initSocketHandlers } from './socket/socketHandler.js'

// ── Initialize Express & HTTP Server ─────────────────────────────
const app = express();
const server = http.createServer(app);

// ── CORS Configuration ──────────────────────────────────────────
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173' || 'http://localhost:5174' || 'http://localhost:5175';

app.use(
	cors({
		origin: [CLIENT_URL, 'http://localhost:5173', 'http://localhost:5174' ,'http://localhost:5175'],
		methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
		credentials: true,
	}),
);

// ── Body Parsing ─────────────────────────────────────────────────
// Increase limit for base64 file attachments
app.use(express.json({ limit: '100mb' }));
app.use(express.urlencoded({ extended: true, limit: '100mb' }));

// ── Static Files (uploaded attachments) ──────────────────────────
app.use('/uploads', express.static('uploads'));

// ── API Routes ───────────────────────────────────────────────────
app.use('/api/chats', chatRoutes);
app.use('/api/users', userRoutes);
app.use('/api/admin', adminRoutes);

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
		origin: [CLIENT_URL, 'http://localhost:5173', 'http://localhost:5174' ,'http://localhost:5175'],
		methods: ['GET', 'POST'],
		credentials: true,
	},
	maxHttpBufferSize: 100 * 1024 * 1024, // 100MB for file attachments
});

// Initialize socket event handlers
initSocketHandlers(io, app);

// ── Connect to MongoDB & Start Server ────────────────────────────
const PORT = process.env.PORT || 8000;

connectDB()
	.then(async () => {
		// Seed database with mock users
		await seedDatabase();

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
