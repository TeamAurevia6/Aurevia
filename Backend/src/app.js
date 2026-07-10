import express from 'express';
import cors from 'cors';
import { errorHandler } from './middlewares/error.js';

// Route imports
import authRoutes from './routes/authRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

const app = express();

// Config Middleware
app.use(
	cors({
		origin: [
			'http://localhost:5173',
			'http://localhost:5174',
			'http://localhost:3000',
		],
		credentials: true,
	}),
);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health Check API
app.get('/health', (req, res) => {
	res.status(200).json({ status: 'ok', service: 'Aurevia Unified Backend' });
});

// Routing mount points matching Frontend API calls
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);

// Error Handling Middleware
app.use(errorHandler);

export default app;
