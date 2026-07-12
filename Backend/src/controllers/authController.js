import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { blacklistToken } from '../services/tokenService.js';
import SystemSetting from '../models/SystemSetting.js';

export const loginUser = async (req, res) => {
	try {
		const { email, uniqueId, password } = req.body;

		const identifier = email || uniqueId;
		if (!identifier || !password) {
			return res.status(400).json({ message: 'Credentials and password are required' });
		}

		// Support search by email or uniqueId
		const user = await User.findOne({
			$or: [{ email: identifier }, { uniqueId: identifier }, { userId: identifier }],
		});

		if (!user) {
			return res.status(401).json({ message: 'Invalid credentials' });
		}

		// Check maintenance mode
		const maintenanceSetting = await SystemSetting.findOne({ key: 'maintenanceMode' });
		const isMaintenance = maintenanceSetting ? maintenanceSetting.value === true : false;
		if (isMaintenance && user.role !== 'admin') {
			return res.status(503).json({
				message: 'Platform is currently under maintenance. Please try again later.'
			});
		}

		// Enforce moderation checks on login
		if (user.status === 'deleted') {
			return res.status(403).json({ message: 'Your account no longer exists. Please contact support.' });
		}

		if (user.status === 'banned') {
			return res.status(403).json({ message: 'You are permanently banned from Aurevia.' });
		}

		if (user.status === 'blocked') {
			if (user.blockedUntil && new Date(user.blockedUntil) > new Date()) {
				const dateStr = new Date(user.blockedUntil).toLocaleDateString();
				return res.status(403).json({
					message: `You are temporarily blocked. You can access your account after ${dateStr}.`
				});
			} else {
				// Expired block -> restore
				user.status = 'active';
				user.blockedUntil = null;
				await user.save();
			}
		}

		// Password check
		const isMatch = await bcrypt.compare(password, user.password || '');
		if (!isMatch) {
			// Fallback check for plain text password in database if not yet updated (safe fallback)
			if (user.password === password) {
				// Auto-upgrade password to hashed
				user.password = await bcrypt.hash(password, 10);
				await user.save();
			} else {
				return res.status(401).json({ message: 'Invalid credentials' });
			}
		}

		// Track first login timestamp
		if (!user.firstLoginAt) {
			user.firstLoginAt = new Date();
			await user.save();
		}

		// Generate access token & refresh token
		const token = jwt.sign(
			{ userId: user.userId, role: user.role },
			process.env.JWT_SECRET,
			{ expiresIn: '7d' } // JWT validity
		);

		res.status(200).json({
			success: true,
			token,
			user: {
				id: user.userId,
				uniqueId: user.uniqueId,
				name: user.name,
				email: user.email,
				role: user.role,
				status: user.status,
				avatar: user.profileImage,
				hasAcceptedTerms: user.hasAcceptedTerms,
				firstLoginAt: user.firstLoginAt,
				suspendedUntil: user.suspendedUntil,
				blockedUntil: user.blockedUntil,
			},
		});
	} catch (error) {
		console.error('Login error:', error.message);
		res.status(500).json({ message: 'Server error' });
	}
};

export const logoutUser = async (req, res) => {
	try {
		const authHeader = req.headers.authorization;
		if (authHeader) {
			const token = authHeader.split(' ')[1];
			await blacklistToken(token, null, 'logout');
		}
		res.status(200).json({ success: true, message: 'Logged out successfully' });
	} catch (error) {
		console.error('Logout error:', error.message);
		res.status(500).json({ message: 'Server error' });
	}
};

export const getMaintenanceStatus = async (req, res) => {
	try {
		const maintenanceSetting = await SystemSetting.findOne({ key: 'maintenanceMode' });
		const isMaintenance = maintenanceSetting ? maintenanceSetting.value === true : false;
		res.status(200).json({ maintenanceMode: isMaintenance });
	} catch (error) {
		console.error('Error fetching maintenance status:', error.message);
		res.status(500).json({ message: 'Server error' });
	}
};
