import { mockStudents } from '../mock/student.js';
import { mockAlumni } from '../mock/alumni.js';
import { mockPosts } from '../mock/posts.js';
import { mockEvents } from '../mock/events.js';
import { mockNotifications } from '../mock/notifications.js';

export const demoInterceptor = async (req, res, next) => {
	const authHeader = req.headers.authorization;
	if (!authHeader || !authHeader.startsWith('Bearer mock-jwt-')) {
		return next();
	}

	const token = authHeader.split(' ')[1];
	const parts = token.split('-');
	const activeUserId = parts[parts.length - 1]; // e.g., u_student_1 or u_alumni_1
	const activeUserRole = parts.includes('student') ? 'student' : 'alumni';

	// Helper to resolve profile by ID
	const findMockUser = (id) => {
		return mockStudents.find(u => u.userId === id || u.id === id) || 
		       mockAlumni.find(u => u.userId === id || u.id === id);
	};

	const activeUser = findMockUser(activeUserId) || (activeUserRole === 'student' ? mockStudents[0] : mockAlumni[0]);

	const path = req.path;
	const method = req.method;

	// Handle GET requests
	if (method === 'GET') {
		// 1. GET /api/auth/maintenance-status
		if (path === '/api/auth/maintenance-status' || path === '/auth/maintenance-status') {
			return res.status(200).json({ maintenanceMode: false });
		}

		// 2. GET /api/me
		if (path === '/api/me' || path === '/me' || path === '/api/auth/me') {
			return res.status(200).json({
				success: true,
				user: {
					id: activeUser.userId,
					uniqueId: activeUser.uniqueId,
					name: activeUser.name,
					email: activeUser.email,
					role: activeUser.role,
					status: activeUser.status,
					avatar: activeUser.profileImage,
					hasAcceptedTerms: true, // Direct bypass
					firstLoginAt: activeUser.firstLoginAt || new Date().toISOString(),
					suspendedUntil: activeUser.suspendedUntil,
					blockedUntil: activeUser.blockedUntil,
				}
			});
		}

		// 3. GET /api/profile/:id (user profile details)
		if (path.startsWith('/api/profile/')) {
			const profileId = path.split('/').pop();
			const targetUser = findMockUser(profileId);
			if (!targetUser) {
				return res.status(404).json({ message: 'User not found' });
			}
			return res.status(200).json({
				id: targetUser.userId,
				userId: targetUser.userId,
				uniqueId: targetUser.uniqueId,
				name: targetUser.name,
				email: targetUser.email,
				avatar: targetUser.profileImage,
				role: targetUser.role,
				status: targetUser.status,
				bio: targetUser.bio,
				designation: targetUser.designation,
				department: targetUser.department,
				batch: targetUser.batch,
				company: targetUser.company,
				location: targetUser.location,
				skills: targetUser.skills,
				connections: targetUser.connections,
				experiences: targetUser.experiences,
				features: targetUser.features,
				isOnline: targetUser.isOnline,
				connectionStatus: activeUser.connections?.includes(targetUser.userId) ? 'synced' : 'none'
			});
		}

		// 4. GET /api/posts (main feed or profile posts)
		if (path === '/api/posts' || path === '/api/posts/') {
			const profileId = req.query.profileId;
			let filteredPosts = [...mockPosts];
			if (profileId) {
				filteredPosts = filteredPosts.filter(p => p.userId === profileId);
			}

			// Populate author (user) on each post
			const populated = filteredPosts.map(p => {
				const author = findMockUser(p.userId);
				return {
					...p,
					commentsCount: 2,
					comments: [],
					likesList: p.likes || [],
					likes: p.likes?.length || 0,
					user: author ? {
						id: author.userId,
						_id: author.userId,
						name: author.name,
						fullName: author.name,
						bio: author.bio || author.designation,
						designation: author.designation,
						avatar: author.profileImage,
						isConnected: activeUser.connections?.includes(author.userId)
					} : null
				};
			});
			return res.status(200).json(populated);
		}

		// 5. GET /api/comments/:postId
		if (path.startsWith('/api/comments/')) {
			const postId = path.split('/').pop();
			const mockComments = [
				{
					_id: `c_1_${postId}`,
					postId: postId,
					userId: 'u_student_1',
					content: 'This is incredibly insightful! Thanks for sharing this post.',
					likes: ['u_alumni_1'],
					replies: [],
					isPinned: false,
					createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
					user: {
						id: 'u_student_1',
						_id: 'u_student_1',
						name: 'Demo Student 1',
						avatar: 'https://i.pravatar.cc/150?u=alex',
						designation: 'Final Year CSE Student'
					}
				},
				{
					_id: `c_2_${postId}`,
					postId: postId,
					userId: 'u_alumni_1',
					content: 'Totally agree. Aurevia helps bridge the student-alumni gap beautifully.',
					likes: [],
					replies: [],
					isPinned: false,
					createdAt: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
					user: {
						id: 'u_alumni_1',
						_id: 'u_alumni_1',
						name: 'Demo Alumni 1',
						avatar: 'https://i.pravatar.cc/150?u=sarah',
						designation: 'Research Lead at DeepMind'
					}
				}
			];
			return res.status(200).json(mockComments);
		}

		// 6. GET /api/events (including sub-routes like register, my, upcoming)
		if (path.startsWith('/api/events')) {
			if (path.endsWith('/my')) {
				const myEvts = mockEvents.filter(e => e.creatorId === activeUserId);
				return res.status(200).json(myEvts);
			}
			if (path.endsWith('/registered')) {
				const regEvts = mockEvents.filter(e => e.registeredUsers?.includes(activeUserId));
				return res.status(200).json(regEvts);
			}
			if (path.endsWith('/upcoming')) {
				return res.status(200).json(mockEvents);
			}
			// Single event details
			if (path !== '/api/events' && path !== '/api/events/') {
				const evtId = path.split('/').pop();
				const evt = mockEvents.find(e => e.id === evtId || e._id === evtId);
				if (evt) {
					return res.status(200).json(evt);
				}
			}
			return res.status(200).json(mockEvents);
		}

		// 7. GET /api/notifications
		if (path === '/api/notifications' || path === '/api/notifications/') {
			const myNotifs = mockNotifications.filter(n => n.userId === activeUserId);
			return res.status(200).json(myNotifs);
		}

		// 8. GET /api/users/connections/:id
		if (path.startsWith('/api/users/connections/')) {
			const userId = path.split('/').pop();
			const targetUser = findMockUser(userId);
			if (!targetUser) {
				return res.status(200).json([]);
			}
			// Map connection IDs to profile objects
			const list = (targetUser.connections || []).map(cId => {
				const u = findMockUser(cId);
				return u ? {
					id: u.userId,
					userId: u.userId,
					name: u.name,
					avatar: u.profileImage,
					role: u.role,
					designation: u.designation,
					department: u.department,
					batch: u.batch
				} : null;
			}).filter(Boolean);
			return res.status(200).json(list);
		}

		// 9. GET /api/connections/synced
		if (path === '/api/connections/synced' || path === '/connections/synced') {
			const otherId = activeUserId === 'u_student_1' ? 'u_alumni_1' : 'u_student_1';
			const otherUser = findMockUser(otherId);
			return res.status(200).json(otherUser ? [{
				id: otherUser.userId,
				userId: otherUser.userId,
				name: otherUser.name,
				avatar: otherUser.profileImage,
				role: otherUser.role,
				designation: otherUser.designation,
				department: otherUser.department,
				batch: otherUser.batch
			}] : []);
		}

		// 10. GET /api/users/search
		if (path === '/api/users/search') {
			const { role, query, skills } = req.query;
			let list = [...mockStudents, ...mockAlumni].filter(u => u.userId !== activeUserId);
			
			// Filter by role
			if (role && role.toLowerCase() !== 'all') {
				list = list.filter(u => u.role?.toLowerCase() === role.toLowerCase());
			}
			
			// Filter by text query
			if (query) {
				const q = query.toLowerCase();
				list = list.filter(u => 
					u.name?.toLowerCase().includes(q) ||
					u.designation?.toLowerCase().includes(q) ||
					u.department?.toLowerCase().includes(q)
				);
			}

			// Filter by skills
			if (skills) {
				const skillsList = skills.toLowerCase().split(',');
				list = list.filter(u => 
					u.skills && u.skills.some(s => skillsList.includes(s.toLowerCase()))
				);
			}

			const searchList = list.map(u => ({
				id: u.userId,
				userId: u.userId,
				uniqueId: u.uniqueId,
				name: u.name,
				avatar: u.profileImage,
				role: u.role,
				designation: u.designation,
				department: u.department,
				batch: u.batch,
				skills: u.skills || [],
				mutualConnections: 0,
				connectionStatus: activeUser.connections?.includes(u.userId) ? 'connected' : 'none'
			}));
			return res.status(200).json(searchList);
		}

		// 11. GET /api/suggestions/alumni or /api/suggestions
		if (path.startsWith('/api/suggestions') || path.startsWith('/api/users/suggestions')) {
			const list = [...mockAlumni, ...mockStudents].filter(u => u.userId !== activeUserId);
			const suggestions = list.map(u => ({
				id: u.userId,
				userId: u.userId,
				name: u.name,
				avatar: u.profileImage,
				role: u.role,
				designation: u.designation,
				department: u.department,
				batch: u.batch,
				skills: u.skills || [],
				mutualConnections: 0,
				connectionStatus: 'none'
			}));
			return res.status(200).json(suggestions);
		}

		// 12. GET /api/chats/conversations (returns dictionary mapping partnerId -> data)
		if (path === '/api/chats/conversations') {
			const otherId = activeUserId === 'u_student_1' ? 'u_alumni_1' : 'u_student_1';
			const otherUser = findMockUser(otherId);
			const conversationData = {
				unreadCount: 1,
				latestMessage: {
					_id: `msg_last_${activeUserId}_${otherId}`,
					senderId: otherId,
					receiverId: activeUserId,
					text: 'Hi! Let me know if you need any guidance about product management or research careers.',
					content: 'Hi! Let me know if you need any guidance about product management or research careers.',
					isSeen: false,
					createdAt: new Date(Date.now() - 5 * 60 * 1000).toISOString()
				}
			};
			const response = {};
			response[otherId] = conversationData;
			return res.status(200).json(response);
		}

		// 13. GET /api/chats/:userId/messages
		if (path.startsWith('/api/chats/') && path.endsWith('/messages')) {
			const otherId = path.split('/')[3];
			const messages = [
				{
					_id: `msg_1_${activeUserId}_${otherId}`,
					senderId: activeUserId,
					receiverId: otherId,
					text: 'Hello! I noticed you work at DeepMind. I would love to connect and learn more about your research path.',
					content: 'Hello! I noticed you work at DeepMind. I would love to connect and learn more about your research path.',
					isSeen: true,
					createdAt: new Date(Date.now() - 20 * 60 * 1000).toISOString()
				},
				{
					_id: `msg_2_${activeUserId}_${otherId}`,
					senderId: otherId,
					receiverId: activeUserId,
					text: 'Hi! Let me know if you need any guidance about product management or research careers.',
					content: 'Hi! Let me know if you need any guidance about product management or research careers.',
					isSeen: false,
					createdAt: new Date(Date.now() - 5 * 60 * 1000).toISOString()
				}
			];
			return res.status(200).json(messages);
		}

		// 14. GET /api/chats/unread-count
		if (path === '/api/chats/unread-count') {
			return res.status(200).json({ unreadCount: 1 });
		}

		// 15. GET /api/posts/saved
		if (path === '/api/posts/saved') {
			return res.status(200).json([]);
		}
	}

	// Handle POST requests in demo mode
	if (method === 'POST') {
		// POST /api/comments/create
		if (path === '/api/comments/create') {
			const { content, postId, userId } = req.body;
			const user = findMockUser(userId || activeUserId);
			return res.status(200).json({
				_id: `c_new_${Date.now()}`,
				postId: postId,
				userId: userId || activeUserId,
				content: content || '',
				likes: [],
				replies: [],
				isPinned: false,
				createdAt: new Date().toISOString(),
				user: {
					id: user?.userId,
					_id: user?.userId,
					name: user?.name,
					avatar: user?.profileImage,
					designation: user?.designation
				}
			});
		}

		// POST /api/comments/:commentId/reply
		if (path.includes('/reply')) {
			const { content } = req.body;
			return res.status(200).json({
				_id: `r_new_${Date.now()}`,
				content: content || '',
				likes: [],
				createdAt: new Date().toISOString(),
				user: {
					id: activeUser.userId,
					_id: activeUser.userId,
					name: activeUser.name,
					avatar: activeUser.profileImage,
					designation: activeUser.designation
				}
			});
		}

		// POST /api/chats/message
		if (path === '/api/chats/message') {
			const { receiverId, text } = req.body;
			return res.status(200).json({
				_id: `msg_${Date.now()}`,
				senderId: activeUserId,
				receiverId: receiverId,
				text: text || '',
				content: text || '',
				isSeen: false,
				createdAt: new Date().toISOString()
			});
		}

		// POST /api/posts
		if (path === '/api/posts') {
			const { content, visibility, images, video } = req.body;
			return res.status(200).json({
				_id: `p_new_${Date.now()}`,
				id: `p_new_${Date.now()}`,
				userId: activeUserId,
				content: content || '',
				images: images || [],
				video: video || null,
				likes: [],
				visibility: visibility || 'public',
				isPinned: false,
				isScheduled: false,
				createdAt: new Date().toISOString(),
				comments: [],
				likesList: [],
				user: {
					id: activeUser.userId,
					_id: activeUser.userId,
					name: activeUser.name,
					fullName: activeUser.name,
					bio: activeUser.bio || activeUser.designation,
					designation: activeUser.designation,
					avatar: activeUser.profileImage,
					isConnected: false
				}
			});
		}

		// POST /api/events
		if (path === '/api/events') {
			const body = req.body;
			return res.status(200).json({
				id: `evt_new_${Date.now()}`,
				_id: `evt_new_${Date.now()}`,
				creatorId: activeUserId,
				creatorName: activeUser.name,
				title: body.title || 'Untitled Event',
				bannerImage: body.bannerImage || null,
				about: body.about || '',
				date: body.date || new Date().toISOString().split('T')[0],
				time: body.time || '',
				mode: body.mode || 'Online',
				location: body.location || 'Online',
				capacity: body.capacity || 100,
				registeredUsers: [],
				hosts: body.hosts || [],
				speakers: body.speakers || [],
				status: 'approved',
				meetingLink: body.meetingLink || '',
				isPosted: true,
				isLive: false,
				agenda: body.agenda || [],
				createdAt: new Date().toISOString()
			});
		}
	}

	// For mutating requests (POST, PUT, PATCH, DELETE), return success immediately in demo mode
	return res.status(200).json({ success: true, message: 'Mock action successful' });
};
