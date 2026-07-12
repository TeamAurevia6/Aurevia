import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Admin from '../models/Admin.js';
import SystemSetting from '../models/SystemSetting.js';
import { isTokenBlacklisted } from '../services/tokenService.js';

const auth = async (req, res, next) => {
	try {
		const authHeader = req.headers.authorization;
		if (!authHeader || !authHeader.startsWith('Bearer ')) {
			return res.status(401).json({ message: 'No token provided' });
		}

		const token = authHeader.split(' ')[1];

		// Check if token is blacklisted
		const blacklisted = await isTokenBlacklisted(token);
		if (blacklisted) {
			return res
				.status(401)
				.json({ message: 'Token has been revoked or invalidated' });
		}

		let userId = null;
		let userRole = null;

		// Support mock tokens for fallback compatibility
		if (token.startsWith('mock-jwt-')) {
			const parts = token.split('-');
			userId = parts[parts.length - 1];
			// E.g. mock-jwt-student-u_student_1 -> u_student_1
			// Determine role from parts
			userRole = parts.includes('student')
				? 'student'
				: parts.includes('alumni')
					? 'alumni'
					: 'admin';
		} else {
			// Real JWT verification
			const decoded = jwt.verify(token, process.env.JWT_SECRET);
			userId = decoded.userId || decoded.id;
			userRole = decoded.role;
		}

		if (!userId) {
			return res.status(401).json({ message: 'Invalid token structure' });
		}

		// Fetch user and check details
		let user = null;
		if (userRole === 'admin') {
			user = await Admin.findOne({ userId });
		} else {
			user = await User.findOne({ userId });
		}

		if (!user) {
			return res.status(404).json({ message: 'User not found' });
		}

		// ── Maintenance Mode Check ──────────────────────────────────────
		const maintenanceSetting = await SystemSetting.findOne({
			key: 'maintenanceMode',
		});
		const isMaintenance = maintenanceSetting
			? maintenanceSetting.value === true
			: false;

		if (isMaintenance && userRole !== 'admin') {
			return res.status(503).json({
				message:
					'Platform is currently under maintenance. Please try again later.',
			});
		}

		let isSuspended = false;

		// Moderation checks only apply to Students and Alumni
		if (userRole !== 'admin') {
			// ── Account Moderation Check ────────────────────────────────────
			if (user.status === 'deleted') {
				return res.status(403).json({
					message:
						'Your account no longer exists. Please contact support.',
				});
			}

			if (user.status === 'banned') {
				return res.status(403).json({
					message: 'You are permanently banned from Aurevia.',
				});
			}

			if (user.status === 'blocked') {
				if (
					user.blockedUntil &&
					new Date(user.blockedUntil) > new Date()
				) {
					const dateStr = new Date(
						user.blockedUntil,
					).toLocaleDateString();
					return res.status(403).json({
						message: `You are temporarily blocked. You can access your account after ${dateStr}.`,
					});
				} else {
					// Block has expired, auto-restore user status to active
					user.status = 'active';
					user.blockedUntil = null;
					await user.save();
				}
			}

			// Suspend check -> Spectator Mode
			if (user.status === 'suspended') {
				if (
					user.suspendedUntil &&
					new Date(user.suspendedUntil) > new Date()
				) {
					isSuspended = true;
				} else {
					// Suspension expired, auto-restore
					user.status = 'active';
					user.suspendedUntil = null;
					await user.save();
				}
			}
		}

		req.userId = userId;
		req.userRole = userRole;
		req.user = user;
		req.isSuspended = isSuspended; // Flag to downstream routes to restrict writes (Spectator Mode)

		next();
	} catch (error) {
		console.error('Auth middleware error:', error.message);
		return res.status(401).json({ message: 'Invalid or expired token' });
	}
};

export default auth;
