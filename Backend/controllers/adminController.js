import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const registerAdmin = async (req, res) => {
	try {
		const { name, email, password, secretKey } = req.body;

		// Validation
		if (!name || !email || !password || !secretKey) {
			return res.status(400).json({ message: 'All fields are required' });
		}

		// Only allow registration if secret key matches backend secret. Otherwise show error.
		const ADMIN_SECRET = process.env.ADMIN_SECRET_KEY || 'aurevia_admin_secret_key_2026';
		if (secretKey !== ADMIN_SECRET) {
			return res.status(403).json({ message: 'Invalid Admin Secret Key' });
		}

		const existingUser = await User.findOne({ email });
		if (existingUser) {
			return res.status(400).json({ message: 'User with this email already exists' });
		}

		const hashedPassword = await bcrypt.hash(password, 10);

		const admin = new User({
			userId: `admin_${Date.now()}`,
			name,
			email,
			role: 'admin',
			password: hashedPassword,
			hasAcceptedTerms: true,
			firstLoginAt: new Date(),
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
				role: admin.role,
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

		const admin = await User.findOne({ email, role: 'admin' });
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

export const getStats = async (req, res) => {
	try {
		// Only accepted users count toward growth analytics
		const totalUsers = await User.countDocuments({
			role: { $in: ['student', 'alumni'] },
			hasAcceptedTerms: true,
		});

		const totalStudents = await User.countDocuments({
			role: 'student',
			hasAcceptedTerms: true,
		});

		const totalAlumni = await User.countDocuments({
			role: 'alumni',
			hasAcceptedTerms: true,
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
			date.setHours(23, 59, 59, 999); // End of that day

			const formattedDate = date.toLocaleDateString('en-US', {
				month: 'short',
				day: '2-digit',
			});

			const countUsers = await User.countDocuments({
				role: { $in: ['student', 'alumni'] },
				hasAcceptedTerms: true,
				firstLoginAt: { $lte: date },
			});

			const countStudents = await User.countDocuments({
				role: 'student',
				hasAcceptedTerms: true,
				firstLoginAt: { $lte: date },
			});

			const countAlumni = await User.countDocuments({
				role: 'alumni',
				hasAcceptedTerms: true,
				firstLoginAt: { $lte: date },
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

export const getActiveUsers = async (req, res) => {
	try {
		const { search, role, batch, page = 1, limit = 10 } = req.query;

		const filter = { role: { $in: ['student', 'alumni'] } };

		if (search) {
			filter.name = { $regex: search, $options: 'i' };
		}

		if (role) {
			filter.role = role.toLowerCase();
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

		// Map online status using the backend socket connection map
		const onlineUsers = req.app.get('onlineUsers');
		
		const mappedUsers = usersList.map((u) => {
			const isOnline = onlineUsers && onlineUsers.has(u.userId.toString());
			return {
				id: u.userId,
				name: u.name,
				email: u.email,
				role: u.role,
				batch: u.batch,
				hasAcceptedTerms: u.hasAcceptedTerms,
				firstLoginAt: u.firstLoginAt,
				status: isOnline ? 'online' : 'offline',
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
