import User from '../models/User.js';
import Report from '../models/Report.js';
import AdminNotification from '../models/AdminNotification.js';
import SyncRequest from '../models/SyncRequest.js';
import Post from '../models/Post.js';

export const getUserMe = async (req, res) => {
	try {
		const user = req.user;
		res.status(200).json({
			success: true,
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
		console.error('Error in getUserMe:', error.message);
		res.status(500).json({ message: 'Server error' });
	}
};

export const acceptTerms = async (req, res) => {
	try {
		const user = req.user;
		const { accepted } = req.body;

		if (accepted !== true) {
			return res
				.status(400)
				.json({ message: 'Payload must contain accepted: true' });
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
			message: 'Terms accepted successfully',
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

// GET /api/profile/:id - Fetch profile
export const getUserProfile = async (req, res) => {
	try {
		const { id } = req.params;
		const targetUserId = id === 'me' ? req.userId : id;
		const targetUser = await User.findOne({ userId: targetUserId });

		if (!targetUser) {
			return res.status(404).json({ message: 'Profile not found' });
		}

		// Exclude deleted status and block checks unless user is an admin
		if (req.userRole !== 'admin') {
			if (targetUser.status === 'deleted') {
				return res.status(404).json({ message: 'Profile not found' });
			}

			// Exclude blocked users from profile view
			const myId = req.userId;
			if (myId && myId !== targetUser.userId) {
				const myRecord = await User.findOne({ userId: myId }).lean();
				if (myRecord?.blockedUsers?.includes(targetUserId) || targetUser.blockedUsers?.includes(myId)) {
					return res.status(404).json({ message: 'Profile not found' });
				}
			}
		}

		const myId = req.userId;

		// Resolve connection/sync status
		let syncStatus = 'none';
		if (myId && myId !== targetUser.userId) {
			const req1 = await SyncRequest.findOne({
				senderId: myId,
				receiverId: targetUser.userId,
			});
			const req2 = await SyncRequest.findOne({
				senderId: targetUser.userId,
				receiverId: myId,
			});
			if (req1 && req1.status === 'accepted') syncStatus = 'connected';
			else if (req2 && req2.status === 'accepted')
				syncStatus = 'connected';
			else if (req1 && req1.status === 'pending')
				syncStatus = 'requested';
			else if (req2 && req2.status === 'pending')
				syncStatus = 'pending';
		}

		const isConnected = targetUser.connections.includes(myId);
		const postsCount = await Post.countDocuments({
			userId: targetUser.userId,
			isScheduled: { $ne: true },
		});

		res.status(200).json({
			id: targetUser.userId,
			userId: targetUser.userId,
			uniqueId: targetUser.uniqueId,
			name: targetUser.name,
			fullName: targetUser.name,
			email: targetUser.email,
			role: targetUser.role,
			avatar: targetUser.profileImage || null,
			profileImage: targetUser.profileImage,
			coverImage:
				targetUser.coverImage ||
				'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&fit=crop',
			bio: targetUser.bio,
			designation: targetUser.designation,
			about: targetUser.aboutMe || '',
			aboutMe: targetUser.aboutMe || '',
			department: targetUser.department,
			batch: targetUser.batch,
			company: targetUser.company,
			location: targetUser.location,
			skills: targetUser.skills,
			connections: targetUser.connections,
			connectionsCount: targetUser.connections.length,
			postsCount: postsCount,
			experiences: targetUser.experiences,
			features: targetUser.features,
			featuredItems: targetUser.features || [],
			isOnline: targetUser.isOnline,
			status: targetUser.status,
			suspendedUntil: targetUser.suspendedUntil,
			blockedUntil: targetUser.blockedUntil,
			syncStatus,
			connectionStatus:
				syncStatus === 'connected'
					? 'synced'
					: syncStatus === 'requested'
						? 'requested'
						: syncStatus === 'pending'
							? 'incoming'
							: 'none',
			isFollowed: false,
		});
	} catch (error) {
		console.error('Error fetching profile:', error.message);
		res.status(500).json({ message: 'Server error' });
	}
};

// PATCH /api/profile/update - Update profile sections (About, Skills, Experience, Featured)
export const updateProfileSection = async (req, res) => {
	try {
		const user = req.user;

		const { section, data } = req.body;
		if (!section || !data) {
			return res
				.status(400)
				.json({ message: 'Section name and data are required' });
		}

		if (section === 'about') {
			user.aboutMe = data.about || data.aboutMe || '';
		} else if (section === 'skills') {
			user.skills = Array.isArray(data.skills) ? data.skills : [];
		} else if (section === 'experience') {
			user.experiences = Array.isArray(data.experiences)
				? data.experiences
				: [];
		} else if (section === 'featured') {
			user.features = Array.isArray(data.featuredItems)
				? data.featuredItems
				: [];
		}

		await user.save();
		const postsCount = await Post.countDocuments({
			userId: user.userId,
			isScheduled: { $ne: true },
		});

		res.status(200).json({
			id: user.userId,
			userId: user.userId,
			uniqueId: user.uniqueId,
			name: user.name,
			fullName: user.name,
			email: user.email,
			role: user.role,
			avatar: user.profileImage || null,
			profileImage: user.profileImage,
			coverImage:
				user.coverImage ||
				'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&fit=crop',
			bio: user.bio,
			designation: user.designation,
			about: user.aboutMe || user.bio || '',
			aboutMe: user.aboutMe || user.bio,
			department: user.department,
			batch: user.batch,
			company: user.company,
			location: user.location,
			skills: user.skills,
			connections: user.connections,
			connectionsCount: user.connections.length,
			postsCount: postsCount,
			experiences: user.experiences,
			features: user.features,
			featuredItems: user.features || [],
			isOnline: user.isOnline,
			status: user.status,
			suspendedUntil: user.suspendedUntil,
			blockedUntil: user.blockedUntil,
			syncStatus: 'none',
			connectionStatus: 'none',
			isFollowed: false,
		});
	} catch (error) {
		console.error('Error updating profile section:', error.message);
		res.status(500).json({ message: 'Server error' });
	}
};

// PATCH /api/profile/:id - General profile update
export const updateProfileBasic = async (req, res) => {
	try {
		const user = req.user;
		const { id } = req.params;
		const targetUserId = id === 'me' ? user.userId : id;

		if (user.userId !== targetUserId) {
			return res
				.status(403)
				.json({ message: 'Unauthorized profile update' });
		}

		const {
			name,
			bio,
			company,
			location,
			designation,
			profileImage,
			avatar,
			coverImage,
		} = req.body;

		if (name) user.name = name;
		if (bio !== undefined) user.bio = bio;
		if (company !== undefined) user.company = company;
		if (location !== undefined) user.location = location;
		if (designation !== undefined) user.designation = designation;
		const finalProfileImage = profileImage !== undefined ? profileImage : avatar;
		if (finalProfileImage !== undefined) user.profileImage = finalProfileImage;
		if (coverImage !== undefined) user.coverImage = coverImage;

		await user.save();
		const postsCount = await Post.countDocuments({
			userId: user.userId,
			isScheduled: { $ne: true },
		});
		res.status(200).json({
			id: user.userId,
			userId: user.userId,
			uniqueId: user.uniqueId,
			name: user.name,
			fullName: user.name,
			email: user.email,
			role: user.role,
			avatar: user.profileImage || null,
			profileImage: user.profileImage,
			coverImage:
				user.coverImage ||
				'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&fit=crop',
			bio: user.bio,
			designation: user.designation,
			about: user.aboutMe || '',
			aboutMe: user.aboutMe || '',
			department: user.department,
			batch: user.batch,
			company: user.company,
			location: user.location,
			skills: user.skills,
			connections: user.connections,
			connectionsCount: user.connections.length,
			postsCount: postsCount,
			experiences: user.experiences,
			features: user.features,
			featuredItems: user.features || [],
			isOnline: user.isOnline,
			status: user.status,
			suspendedUntil: user.suspendedUntil,
			blockedUntil: user.blockedUntil,
			syncStatus: 'none',
			connectionStatus: 'none',
			isFollowed: false,
		});
	} catch (error) {
		console.error('Error updating profile basic:', error.message);
		res.status(500).json({ message: 'Server error' });
	}
};

// GET /api/users/suggestions - Connection suggestions
export const getSuggestions = async (req, res) => {
	try {
		const myId = req.userId;
		const limit = parseInt(req.query.limit) || 8;

		// Get user's current connections and blocked list
		const connections = await SyncRequest.find({
			$or: [{ senderId: myId }, { receiverId: myId }],
			status: { $in: ['accepted', 'pending'] },
		}).lean();

		const connectedUserIds = connections.map((c) =>
			c.senderId === myId ? c.receiverId : c.senderId,
		);
		const userRecord = await User.findOne({ userId: myId });

		const excludeIds = [
			myId,
			...connectedUserIds,
			...(userRecord?.blockedUsers || []),
		];

		const filter = {
			userId: { $not: { $in: excludeIds } },
			status: { $nin: ['deleted', 'banned'] },
			hasAcceptedTerms: true,
		};

		if (userRecord && userRecord.role === 'student') {
			filter.role = 'alumni';
		} else {
			filter.role = { $in: ['student', 'alumni'] };
		}

		// Sort: match department first
		const suggestions = await User.find(filter).limit(limit).lean();

		const mapped = suggestions.map((u) => ({
			id: u.userId,
			userId: u.userId,
			name: u.name,
			role: u.role,
			avatar: u.profileImage || null,
			profileImage: u.profileImage,
			bio: u.bio,
			designation: u.designation || 'Aurevia Member',
			department: u.department,
			batch: u.batch,
			location: u.location,
			connectionStatus: 'none',
		}));

		res.status(200).json(mapped);
	} catch (error) {
		console.error('Error getting suggestions:', error.message);
		res.status(500).json({ message: 'Server error' });
	}
};

// POST /api/users/:id/report - Report user profile
export const reportUser = async (req, res) => {
	try {
		const reporterId = req.userId;
		const { id } = req.params;
		const { reason } = req.body;

		if (!reason) {
			return res
				.status(400)
				.json({ message: 'Reason for reporting is required' });
		}

		const report = await Report.create({
			reporterId,
			targetType: 'user',
			targetId: id,
			reason,
			status: 'pending',
		});

		// Fetch details to build the admin notification
		const reporter = await User.findOne({ userId: reporterId });
		const targetUserDoc = await User.findOne({ userId: id });

		const adminNotif = await AdminNotification.create({
			type: 'profileReport',
			sender: {
				id: reporterId,
				name: reporter?.name || 'User',
				avatar: reporter?.profileImage || null,
				role: reporter?.role || 'student',
			},
			targetUser: targetUserDoc
				? {
						id: targetUserDoc.userId,
						name: targetUserDoc.name,
						avatar: targetUserDoc.profileImage || null,
						role: targetUserDoc.role,
						email: targetUserDoc.email,
						department: targetUserDoc.department,
						batch: targetUserDoc.batch,
					}
				: null,
			reason,
			preview: `Reported profile: "${reason}"`,
		});

		// Notify admins about the reported profile (realtime socket)
		const io = req.app.get('socketio');
		if (io) {
			io.emit('admin_notification', {
				...adminNotif.toObject(),
				id: adminNotif._id.toString(),
			});
		}

		res.status(201).json({ success: true, report });
	} catch (error) {
		console.error('Error reporting profile:', error.message);
		res.status(500).json({ message: 'Server error' });
	}
};

// GET /api/users/connections/:id - Get connections
export const getUserConnections = async (req, res) => {
	try {
		const { id } = req.params;
		const targetUserId = id === 'me' ? req.userId : id;
		const user = await User.findOne({ userId: targetUserId });
		if (!user) return res.status(404).json({ message: 'User not found' });

		const connections = await User.find({
			userId: { $in: user.connections },
		}).lean();
		const mapped = connections.map((f) => ({
			id: f.userId,
			name: f.name,
			avatar: f.profileImage || null,
			role: f.role,
			designation: f.designation || 'Aurevia Member',
			bio: f.bio,
		}));

		res.status(200).json(mapped);
	} catch (error) {
		console.error('Error getting connections:', error.message);
		res.status(500).json({ message: 'Server error' });
	}
};

// GET /api/users/search - Search profiles
export const searchUsers = async (req, res) => {
	try {
		const myId = req.userId;
		const { query, role, skills } = req.query;

		const userRecord = await User.findOne({ userId: myId });
		const blockedUsers = userRecord ? userRecord.blockedUsers : [];

		const filter = {
			userId: { $ne: myId, $nin: blockedUsers },
			role: { $in: ['student', 'alumni'] },
			hasAcceptedTerms: true,
			status: { $nin: ['deleted', 'banned'] },
		};

		if (role && role !== 'All') {
			filter.role = role.toLowerCase();
		}

		if (skills) {
			const skillsArr = Array.isArray(skills)
				? skills
				: skills
						.split(',')
						.map((s) => s.trim())
						.filter(Boolean);
			if (skillsArr.length > 0) {
				filter.skills = {
					$in: skillsArr.map((s) => new RegExp(`^${s}$`, 'i')),
				};
			}
		}

		if (query) {
			const q = query.trim();
			filter.$or = [
				{ name: { $regex: q, $options: 'i' } },
				{ designation: { $regex: q, $options: 'i' } },
				{ bio: { $regex: q, $options: 'i' } },
				{ company: { $regex: q, $options: 'i' } },
				{ skills: { $regex: q, $options: 'i' } },
				{ department: { $regex: q, $options: 'i' } },
			];
		}

		const results = await User.find(filter).limit(100).lean();

		// Batch fetch all sync requests for the current user to determine sync status in memory
		const mySyncRequests = myId
			? await SyncRequest.find({
					$or: [{ senderId: myId }, { receiverId: myId }],
				}).lean()
			: [];

		// Build a map of otherUserId -> syncStatus
		const syncMap = new Map();
		mySyncRequests.forEach((req) => {
			if (req.status === 'accepted') {
				const otherId = req.senderId === myId ? req.receiverId : req.senderId;
				syncMap.set(otherId, 'connected');
			} else if (req.status === 'pending') {
				if (req.senderId === myId) {
					syncMap.set(req.receiverId, 'requested');
				} else {
					syncMap.set(req.senderId, 'pending');
				}
			}
		});

		const populated = results.map((u) => {
			const syncStatus = syncMap.get(u.userId) || 'none';

			return {
				id: u.userId,
				userId: u.userId,
				name: u.name,
				role: u.role,
				profileImage: u.profileImage || null,
				avatar: u.profileImage || null,
				coverImage: u.coverImage,
				bio: u.bio,
				designation:
					u.designation ||
					u.bio ||
					(u.role === 'alumni'
						? 'Alumni Member'
						: 'Student Member'),
				department: u.department,
				batch: u.batch,
				company: u.company,
				location: u.location,
				skills: u.skills || [],
				syncStatus,
				connectionStatus:
					syncStatus === 'connected'
						? 'synced'
						: syncStatus === 'requested'
							? 'requested'
							: syncStatus === 'pending'
								? 'incoming'
								: 'none',
			};
		});

		res.status(200).json(populated);
	} catch (error) {
		console.error('Error searching users:', error.message);
		res.status(500).json({ message: 'Server error' });
	}
};

export const getBlockedUsers = async (req, res) => {
	try {
		const myId = req.userId;
		const user = await User.findOne({ userId: myId });
		if (!user) return res.status(404).json({ message: 'User not found' });

		const blockedList = await User.find({
			userId: { $in: user.blockedUsers },
		}).lean();

		const mapped = blockedList.map((u) => ({
			id: u.userId,
			userId: u.userId,
			name: u.name,
			role: u.role,
			avatar: u.profileImage || null,
			designation: u.designation || u.bio || 'Aurevia Member',
		}));

		res.status(200).json(mapped);
	} catch (error) {
		console.error('Error getting blocked users:', error.message);
		res.status(500).json({ message: 'Server error' });
	}
};
