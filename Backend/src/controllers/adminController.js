import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Admin from '../models/Admin.js';
import SystemSetting from '../models/SystemSetting.js';
import Notification from '../models/Notification.js';
import AdminNotification from '../models/AdminNotification.js';
import Activity from '../models/Activity.js';
import Event from '../models/Event.js';
import { sendRealtimeNotification } from '../socket/notification.socket.js';

export const registerAdmin = async (req, res) => {
	try {
		const { name, email, password, secretKey } = req.body;

		if (!name || !email || !password || !secretKey) {
			return res.status(400).json({ message: 'All fields are required' });
		}

		if (password.length < 8) {
			return res.status(400).json({ message: 'Password must be at least 8 characters' });
		}

		const ADMIN_SECRET = process.env.ADMIN_SECRET_KEY || '123admin';
		if (secretKey !== ADMIN_SECRET) {
			return res.status(403).json({ message: 'Invalid Admin Secret Key' });
		}

		const existingUser = await Admin.findOne({ email });
		if (existingUser) {
			return res.status(400).json({ message: 'Admin with this email already exists' });
		}

		const hashedPassword = await bcrypt.hash(password, 10);

		const admin = new Admin({
			userId: `admin_${Date.now()}`,
			name,
			email,
			password: hashedPassword,
		});

		await admin.save();

		const token = jwt.sign(
			{ userId: admin.userId, role: 'admin' },
			process.env.JWT_SECRET,
			{ expiresIn: '7d' }
		);

		res.status(201).json({
			success: true,
			token,
			user: {
				id: admin.userId,
				name: admin.name,
				email: admin.email,
				role: 'admin',
			},
		});
	} catch (error) {
		console.error('Error in registerAdmin:', error.message);
		res.status(500).json({ message: 'Server error' });
	}
};

export const loginAdmin = async (req, res) => {
	try {
		const { email, password } = req.body;

		if (!email || !password) {
			return res.status(400).json({ message: 'Email and password are required' });
		}

		const admin = await Admin.findOne({ email });
		if (!admin) {
			return res.status(401).json({ message: 'Invalid admin credentials' });
		}

		const isMatch = await bcrypt.compare(password, admin.password);
		if (!isMatch) {
			return res.status(401).json({ message: 'Invalid admin credentials' });
		}

		const token = jwt.sign(
			{ userId: admin.userId, role: 'admin' },
			process.env.JWT_SECRET,
			{ expiresIn: '7d' }
		);

		res.status(200).json({
			success: true,
			token,
			user: {
				id: admin.userId,
				name: admin.name,
				email: admin.email,
				role: admin.role,
			},
		});
	} catch (error) {
		console.error('Error in loginAdmin:', error.message);
		res.status(500).json({ message: 'Server error' });
	}
};

// GET /api/admin/stats - Accepted users cumulative growth
export const getStats = async (req, res) => {
	try {
		// Total Accepted Users (Students + Alumni who accepted terms)
		const totalUsers = await User.countDocuments({
			role: { $in: ['student', 'alumni'] },
			hasAcceptedTerms: true,
			status: { $ne: 'deleted' }
		});

		// Total Imported Students
		const totalStudents = await User.countDocuments({
			role: 'student',
			status: { $ne: 'deleted' }
		});

		// Total Imported Alumni
		const totalAlumni = await User.countDocuments({
			role: 'alumni',
			status: { $ne: 'deleted' }
		});

		// Build weekly cumulative growth data for the last 7 days
		const weeklyGrowth = {
			users: [],
			students: [],
			alumni: [],
		};

		for (let i = 6; i >= 0; i--) {
			const date = new Date();
			date.setDate(date.getDate() - i);
			date.setHours(23, 59, 59, 999);

			const formattedDate = date.toLocaleDateString('en-US', {
				month: 'short',
				day: '2-digit',
			});

			// Cumulative accepted users growth (dependent on terms login date)
			const countUsers = await User.countDocuments({
				role: { $in: ['student', 'alumni'] },
				hasAcceptedTerms: true,
				status: { $ne: 'deleted' },
				firstLoginAt: { $lte: date },
			});

			// Cumulative imported students growth (dependent on import creation date)
			const countStudents = await User.countDocuments({
				role: 'student',
				status: { $ne: 'deleted' },
				createdAt: { $lte: date },
			});

			// Cumulative imported alumni growth (dependent on import creation date)
			const countAlumni = await User.countDocuments({
				role: 'alumni',
				status: { $ne: 'deleted' },
				createdAt: { $lte: date },
			});

			weeklyGrowth.users.push({ date: formattedDate, count: countUsers });
			weeklyGrowth.students.push({ date: formattedDate, count: countStudents });
			weeklyGrowth.alumni.push({ date: formattedDate, count: countAlumni });
		}

		res.status(200).json({
			success: true,
			totalUsers,
			totalStudents,
			totalAlumni,
			weeklyGrowth,
		});
	} catch (error) {
		console.error('Error in getStats:', error.message);
		res.status(500).json({ message: 'Server error' });
	}
};

// GET /api/admin/active-users - Active users paginated table
export const getActiveUsers = async (req, res) => {
	try {
		const { search, role, batch, page = 1, limit = 10 } = req.query;

		const filter = {};

		if (search) {
			filter.name = { $regex: search, $options: 'i' };
		}

		if (role) {
			filter.role = role.toLowerCase();
		} else {
			filter.role = { $in: ['student', 'alumni'] };
		}

		if (batch) {
			filter.batch = batch;
		}

		const pageNum = parseInt(page) || 1;
		const limitNum = parseInt(limit) || 10;
		const skip = (pageNum - 1) * limitNum;

		const usersList = await User.find(filter)
			.sort({ createdAt: -1 })
			.skip(skip)
			.limit(limitNum);

		const totalCount = await User.countDocuments(filter);
		const hasMore = skip + usersList.length < totalCount;

		// Map online status using local socket connections
		const onlineUsers = req.app.get('onlineUsers');
		
		const mappedUsers = usersList.map((u) => {
			const isOnline = onlineUsers && onlineUsers.has(u.userId.toString());
			return {
				id: u.userId,
				userId: u.userId,
				uniqueId: u.uniqueId,
				name: u.name,
				email: u.email,
				role: u.role,
				batch: u.batch,
				department: u.department,
				hasAcceptedTerms: u.hasAcceptedTerms,
				firstLoginAt: u.firstLoginAt,
				status: u.status,
				warningCount: u.warningCount,
				suspendedUntil: u.suspendedUntil,
				blockedUntil: u.blockedUntil,
				isOnline,
			};
		});

		res.status(200).json({
			success: true,
			users: mappedUsers,
			total: totalCount,
			page: pageNum,
			hasMore,
		});
	} catch (error) {
		console.error('Error in getActiveUsers:', error.message);
		res.status(500).json({ message: 'Server error' });
	}
};
