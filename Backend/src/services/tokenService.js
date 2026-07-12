import jwt from 'jsonwebtoken';
import TokenBlacklist from '../models/TokenBlacklist.js';

export const blacklistToken = async (token, expiresAt, reason = 'logout') => {
	try {
		// Clean "Bearer " prefix if present
		const cleanedToken = token.startsWith('Bearer ')
			? token.split(' ')[1]
			: token;

		// If expiresAt is not provided, try to decode token and get exp, or default to 24h
		let expDate = expiresAt;
		if (!expDate) {
			try {
				const decoded = jwt.decode(cleanedToken);
				if (decoded && decoded.exp) {
					expDate = new Date(decoded.exp * 1000);
				}
			} catch (err) {
				// ignore decode error
			}
		}

		if (!expDate) {
			expDate = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24h fallback
		}

		let jti = '';
		try {
			const decoded = jwt.decode(cleanedToken);
			if (decoded && decoded.jti) {
				jti = decoded.jti;
			}
		} catch (err) {}

		await TokenBlacklist.create({
			token: cleanedToken,
			jti,
			expiresAt: expDate,
			reason,
		});
		return true;
	} catch (error) {
		console.error('Error blacklisting token:', error.message);
		return false;
	}
};

export const isTokenBlacklisted = async (token) => {
	try {
		const cleanedToken = token.startsWith('Bearer ')
			? token.split(' ')[1]
			: token;
		const blacklistRecord = await TokenBlacklist.findOne({
			token: cleanedToken,
		});
		if (blacklistRecord) return true;

		// Also check by token identifier (jti) if decodeable
		try {
			const decoded = jwt.decode(cleanedToken);
			if (decoded && decoded.jti) {
				const jtiRecord = await TokenBlacklist.findOne({
					jti: decoded.jti,
				});
				if (jtiRecord) return true;
			}
		} catch (err) {}

		return false;
	} catch (error) {
		console.error('Error checking blacklisted token:', error.message);
		return false;
	}
};
