import User from '../models/User.js';

export const getUserMe = async (req, res) => {
	try {
		const userId = req.userId;
		if (!userId) {
			return res.status(401).json({ message: 'Unauthorized, no user ID' });
		}

		let user = await User.findOne({ userId });
		if (!user) {
			return res.status(404).json({ message: 'User not found in database' });
		}

		res.status(200).json({
			success: true,
			user: {
				id: user.userId,
				name: user.name,
				email: user.email,
				role: user.role,
				hasAcceptedTerms: user.hasAcceptedTerms,
				firstLoginAt: user.firstLoginAt,
			},
		});
	} catch (error) {
		console.error('Error in getUserMe:', error.message);
		res.status(500).json({ message: 'Server error' });
	}
};

export const acceptTerms = async (req, res) => {
	try {
		const userId = req.userId;
		const { accepted } = req.body;

		if (!userId) {
			return res.status(401).json({ message: 'Unauthorized, no user ID' });
		}

		if (accepted !== true) {
			return res.status(400).json({ message: 'Payload must contain accepted: true' });
		}

		let user = await User.findOne({ userId });
		if (!user) {
			return res.status(404).json({ message: 'User not found in database' });
		}

		if (!user.hasAcceptedTerms) {
			user.hasAcceptedTerms = true;
		}

		if (!user.firstLoginAt) {
			user.firstLoginAt = new Date();
		}

		await user.save();

		res.status(200).json({
			success: true,
			message: 'Terms and conditions accepted successfully',
			user: {
				id: user.userId,
				name: user.name,
				email: user.email,
				role: user.role,
				hasAcceptedTerms: user.hasAcceptedTerms,
				firstLoginAt: user.firstLoginAt,
			},
		});
	} catch (error) {
		console.error('Error in acceptTerms:', error.message);
		res.status(500).json({ message: 'Server error' });
	}
};
