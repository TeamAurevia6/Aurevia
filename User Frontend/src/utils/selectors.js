import { users } from '../data/users';
import { posts } from '../data/posts';
import { events } from '../data/events';
import { notifications } from '../data/notifications';
import { comments } from '../data/comments';
import { isEventEnded } from '../lib/eventHelpers';

const getCookie = (name) => {
	const value = `; ${document.cookie}`;
	const parts = value.split(`; ${name}=`);
	if (parts.length === 2) return decodeURIComponent(parts.pop().split(';').shift());
	return null;
};

const getSharedModeration = () => {
	try {
		const raw = getCookie('aurevia_moderation_sync');
		return raw ? JSON.parse(raw) : {};
	} catch (e) {
		return {};
	}
};

const getDeletedPostIdsSync = () => {
	try {
		const raw = getCookie('aurevia_deleted_posts_sync');
		return raw ? JSON.parse(raw) : [];
	} catch (e) {
		return [];
	}
};

const getDeletedCommentIdsSync = () => {
	try {
		const raw = getCookie('aurevia_deleted_comments_sync');
		return raw ? JSON.parse(raw) : [];
	} catch (e) {
		return [];
	}
};

export const demoStudentUser = {
	id: 'u_demo_student',
	uniqueId: 'STU-DEMO-001',
	role: 'student',
	name: 'Demo Student',
	email: 'demo.student@aurevia.com',
	profileImage: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&h=150&fit=crop',
	coverImage: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&fit=crop',
	bio: 'Demo CSE Student | Aurevia Spectator',
	designation: 'Demo Student Account',
	department: 'Computer Science and Engineering',
	batch: '2023-2027',
	company: 'SKFGI',
	location: 'Kolkata, India',
	skills: ['React', 'Node.js', 'Problem Solving'],
	followers: 0,
	following: 0,
	posts: [],
	savedPosts: [],
	blockedUsers: [],
	experiences: [
		{
			role: 'Demo Student Account',
			company: 'SKFGI',
			duration: '2023 - Present',
			description: 'Demo session spectator account.'
		}
	],
	features: [],
	isOnline: true,
	syncStatus: 'connected',
	createdAt: new Date().toISOString()
};

export const demoAlumniUser = {
	id: 'u_demo_alumni',
	uniqueId: 'ALU-DEMO-001',
	role: 'alumni',
	name: 'Demo Alumni',
	email: 'demo.alumni@aurevia.com',
	profileImage: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop',
	coverImage: 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=800&fit=crop',
	bio: 'Demo Tech Lead | SKFGI Alumni Spectator',
	designation: 'Demo Alumni Account',
	department: 'Computer Science and Engineering',
	batch: '2015-2019',
	company: 'Google',
	location: 'California, USA',
	skills: ['React', 'System Design', 'Mentorship'],
	followers: 0,
	following: 0,
	posts: [],
	savedPosts: [],
	blockedUsers: [],
	experiences: [
		{
			role: 'Demo Alumni Account',
			company: 'Google',
			duration: '2019 - Present',
			description: 'Demo session spectator account.'
		}
	],
	features: [],
	isOnline: true,
	syncStatus: 'connected',
	createdAt: new Date().toISOString()
};

const getUsersFromStorage = () => {
	let stored = localStorage.getItem('aurevia_profiles_v2');
	let baseUsers = [];
	if (!stored) {
		if (!sessionStorage.getItem('demoMode')) {
			localStorage.setItem('aurevia_profiles_v2', JSON.stringify(users));
		}
		baseUsers = [...users];
	} else {
		try {
			baseUsers = JSON.parse(stored);
		} catch (_e) {
			baseUsers = [...users];
		}
	}

	// Merge cookie-synced uploaded users
	try {
		const uploadedRaw = getCookie('aurevia_uploaded_users_sync');
		if (uploadedRaw) {
			const uploadedUsers = JSON.parse(uploadedRaw);
			uploadedUsers.forEach((uu) => {
				if (!baseUsers.some((bu) => bu.id.toString() === uu.id.toString() || bu.email.toLowerCase() === uu.email.toLowerCase())) {
					baseUsers.push({
						...uu,
						profileImage: uu.avatar || `https://i.pravatar.cc/150?u=${encodeURIComponent(uu.email)}`,
						bio: `${uu.role === 'student' ? 'Student' : 'Alumni'} | Department of ${uu.department}`,
						designation: `${uu.role === 'student' ? 'Student' : 'Alumni'} at SKFGI`,
						location: 'Kolkata, India',
						skills: ['React', 'Node.js', 'Problem Solving'],
						followers: 0,
						following: 0,
						posts: [],
						savedPosts: [],
						blockedUsers: [],
						experiences: [
							{
								role: `${uu.role === 'student' ? 'Student' : 'Alumni'}`,
								company: 'SKFGI',
								duration: uu.batch,
								description: 'Imported via institution data upload.'
							}
						],
						features: [],
						isOnline: false,
						syncStatus: 'none',
						createdAt: uu.createdAt || new Date().toISOString()
					});
				}
			});
		}
	} catch (e) {
		console.error("Failed to parse uploaded users sync in selectors:", e);
	}

	if (sessionStorage.getItem('demoMode')) {
		if (!baseUsers.some((bu) => bu.id.toString() === 'u_demo_student')) {
			baseUsers.unshift(demoStudentUser);
		}
		if (!baseUsers.some((bu) => bu.id.toString() === 'u_demo_alumni')) {
			baseUsers.unshift(demoAlumniUser);
		}
	}

	return baseUsers;
};

export const getUserById = (id) => {
	if (!id) return null;
	const allUsers = getUsersFromStorage();
	const user = allUsers.find((u) => u.id.toString() === id.toString());
	if (!user) return null;
	
	// Merge shared moderation cookie state
	const sharedMod = getSharedModeration();
	const userMod = sharedMod[user.id.toString()];
	let mergedUser = { ...user };
	if (userMod) {
		mergedUser = { ...mergedUser, ...userMod };
	}

	if (mergedUser.isDeleted) return null;

	// Dynamically resolve connection status from localStorage blocks if applicable
	const storedBlocked = JSON.parse(localStorage.getItem('aurevia_blocked_user_ids') || '[]');
	const userStr = localStorage.getItem('user') || sessionStorage.getItem('user');
	const myId = userStr ? JSON.parse(userStr).id : '';

	let syncStatus = mergedUser.syncStatus;
	if (myId) {
		const storedConn = localStorage.getItem(`aurevia_conn_${myId}_${mergedUser.id}`);
		if (storedConn) {
			syncStatus = storedConn;
		}
	}
	if (storedBlocked.includes(mergedUser.id.toString())) {
		syncStatus = 'blocked';
	}

	return {
		...mergedUser,
		avatar: mergedUser.profileImage || `https://i.pravatar.cc/150?u=${encodeURIComponent(mergedUser.email || mergedUser.name)}`,
		fullName: mergedUser.name,
		online: mergedUser.isOnline,
		blocked: storedBlocked.includes(mergedUser.id.toString()),
		connectionStatus: syncStatus === 'connected' || syncStatus === 'synced' ? 'synced' : (syncStatus === 'requested' || syncStatus === 'pending' ? 'pending' : 'none'),
	};
};

export const getAllUsers = () => {
	const allUsers = getUsersFromStorage();
	return allUsers.map((u) => getUserById(u.id)).filter(Boolean);
};

export const getFollowers = (userId) => {
	// Fallback to static follower list if none is set
	const user = getUserById(userId);
	if (!user) return [];
	// Map random users as followers for demo compatibility
	const defaultFollowers = [
		{ id: '101', name: 'Sarah Jenkins', role: 'Alumni', designation: 'Senior Software Engineer @ Google', avatar: 'https://i.pravatar.cc/150?u=101' },
		{ id: '102', name: 'Elena Rodriguez', role: 'Alumni', designation: 'UX Director @ Airbnb', avatar: 'https://i.pravatar.cc/150?u=102' },
		{ id: '201', name: 'John Smith', role: 'Student', designation: 'Computer Science Junior @ SKFGI', avatar: 'https://i.pravatar.cc/150?u=201' }
	];
	return defaultFollowers.map(f => getUserById(f.id) || f);
};

export const getFollowing = (userId) => {
	const user = getUserById(userId);
	if (!user) return [];
	const defaultFollowing = [
		{ id: '101', name: 'Sarah Jenkins', role: 'Alumni', designation: 'Senior Software Engineer @ Google', avatar: 'https://i.pravatar.cc/150?u=101' },
		{ id: '108', name: 'Lisa Wang', role: 'Alumni', designation: 'Frontend Dev @ Shopify', avatar: 'https://i.pravatar.cc/150?u=108' }
	];
	return defaultFollowing.map(f => getUserById(f.id) || f);
};

// ── POST SELECTORS ──────────────────────────────────────────────────

export const getPostById = (id) => {
	if (!id) return null;
	
	
	// Dynamic reconstruction for in-memory fallback posts
	if (id.toString().startsWith('p-fb-1-') || id.toString().startsWith('p-fb-2-')) {
		const isFirst = id.toString().startsWith('p-fb-1-');
		const userId = id.toString().substring(7);
		const author = getUserById(userId);
		if (author) {
			const postComments = getCommentsByPost(id);
			const basePost = {
				id: id.toString(),
				authorId: userId,
				userId: userId,
				content: isFirst 
					? "Excited to be a part of the Aurevia professional networking platform! Looking forward to connecting with fellow students and alumni. 🚀🎓"
					: "Networking isn't just about connecting people. It's about connecting people with people, people with ideas, and people with opportunities. Let's keep building! 🙌✨",
				likes: isFirst ? 24 : 42,
				comments: isFirst ? 3 : 8,
				createdAt: isFirst ? "2d ago" : "4d ago",
				visibility: 'public'
			};
			return {
				...basePost,
				user: {
					_id: author.id,
					id: author.id,
					name: author.name,
					fullName: author.name,
					bio: author.bio || author.designation,
					designation: author.designation,
					avatar: author.avatar,
					isFollowed: author.connectionStatus === 'synced',
				},
				image: null,
				likes: basePost.likes,
				likesList: [],
				comments: Math.max(basePost.comments, postComments.reduce((acc, c) => acc + 1 + (c.replies ? c.replies.length : 0), 0))
			};
		}
	}
	
	const deletedIds = JSON.parse(localStorage.getItem('aurevia_deleted_posts') || '[]');
	const syncDeletedIds = getDeletedPostIdsSync();
	const allDeletedIds = [...new Set([...deletedIds, ...syncDeletedIds])].map(x => x.toString());
	if (allDeletedIds.includes(id.toString())) return null;

	const userStr = localStorage.getItem('user') || sessionStorage.getItem('user');
	const currentUser = userStr ? JSON.parse(userStr) : null;
	const myId = currentUser ? currentUser.id.toString() : '';
	if (myId) {
		const reportedIds = JSON.parse(localStorage.getItem(`aurevia_reported_posts_${myId}`) || '[]');
		if (reportedIds.map(x => x.toString()).includes(id.toString())) return null;
	}

	// 1. Check custom posts in localStorage first
	const customPosts = JSON.parse(localStorage.getItem('aurevia_posts') || '[]');
	let post = customPosts.find((p) => p.id.toString() === id.toString());
	
	if (!post) {
		// 2. Check mock posts database
		post = posts.find((p) => p.id.toString() === id.toString());
	}

	if (!post) return null;

	if (post.visibility === 'private') {
		const authorId = post.authorId || post.userId;
		if (authorId && authorId.toString() !== myId) {
			// Check if they are synced
			const blockedIds = JSON.parse(localStorage.getItem('aurevia_blocked_user_ids') || '[]');
			let synced = false;
			if (myId) {
				const storedConn = localStorage.getItem(`aurevia_conn_${myId}_${authorId}`);
				if (storedConn === 'connected' || storedConn === 'synced') {
					synced = true;
				} else if (!storedConn) {
					// Fallback to resolved user connectionStatus
					const author = getUserById(authorId);
					if (author && author.connectionStatus === 'synced') {
						synced = true;
					}
				}
			}
			if (!synced || blockedIds.includes(authorId.toString())) {
				return null;
			}
		}
	}

	const author = getUserById(post.authorId || post.userId);
	if (!author) return null;
	
	// Structure populated comments
	const postComments = getCommentsByPost(post.id);

	return {
		...post,
		userId: post.authorId || post.userId,
		user: author ? {
			_id: author.id,
			id: author.id,
			name: author.name,
			fullName: author.name,
			bio: author.bio || author.designation,
			designation: author.designation,
			avatar: author.avatar,
			isFollowed: author.connectionStatus === 'synced',
		} : null,
		image: post.images?.[0] || post.image || null,
		likes: Array.isArray(post.likes) ? post.likes.length : (post.likes || 0),
		likesList: Array.isArray(post.likes) ? post.likes : [],
		comments: postComments.reduce((acc, c) => acc + 1 + (c.replies ? c.replies.length : 0), 0),
	};
};

export const getPostAuthor = (postId) => {
	const post = getPostById(postId);
	if (!post) return null;
	return getUserById(post.userId);
};

export const getAllPosts = () => {
	// Pull posts from localstorage and default posts db
	const customPosts = JSON.parse(localStorage.getItem('aurevia_posts') || '[]');
	const deletedIds = JSON.parse(localStorage.getItem('aurevia_deleted_posts') || '[]');
	const syncDeletedIds = getDeletedPostIdsSync();
	const allDeletedIds = [...new Set([...deletedIds, ...syncDeletedIds])].map(x => x.toString());
	
	const filteredMocks = posts.filter(
		(p) => !allDeletedIds.includes(p.id.toString()) && !customPosts.some((cp) => cp.id.toString() === p.id.toString())
	);

	const combined = [...customPosts, ...filteredMocks].filter(p => !allDeletedIds.includes(p.id.toString()));
	return combined.map((p) => getPostById(p.id)).filter(Boolean);
};

export const getSavedPosts = (userId) => {
	const savedIds = JSON.parse(localStorage.getItem('aurevia_saved_posts') || '[]');
	return savedIds.map((id) => getPostById(id)).filter(Boolean);
};

// ── COMMENT SELECTORS ───────────────────────────────────────────────

export const getCommentsByPost = (postId) => {
	if (!postId) return [];
	
	// Read custom comments from storage
	let customComments = [];
	try {
		customComments = JSON.parse(localStorage.getItem('aurevia_comments') || '[]');
	} catch (e) {}

	const deletedCommentIds = getDeletedCommentIdsSync().map(x => x.toString());
	const filteredMocks = comments.filter((c) => 
		c.postId.toString() === postId.toString() &&
		!deletedCommentIds.includes(c.id.toString())
	);
	
	const postCustomComments = customComments.filter((c) => 
		c.postId.toString() === postId.toString() &&
		!deletedCommentIds.includes((c.id || c._id || '').toString())
	);

	const combined = [...filteredMocks, ...postCustomComments];

	return combined.map((c) => {
		const commentator = getUserById(c.userId);
		return {
			...c,
			_id: c.id || c._id,
			user: commentator ? {
				id: commentator.id,
				name: commentator.name,
				avatar: commentator.avatar,
			} : { id: c.userId, name: 'User', avatar: null },
			content: c.text || c.content,
			likes: Array.isArray(c.likes) ? c.likes.length : (c.likes || 0),
			replies: (c.replies || []).filter(r => !deletedCommentIds.includes(r.id.toString())).map((r) => {
				const replier = getUserById(r.userId);
				return {
					...r,
					_id: r.id || r._id,
					user: replier ? {
						id: replier.id,
						name: replier.name,
						avatar: replier.avatar,
					} : { id: r.userId, name: 'User', avatar: null },
					content: r.text || r.content,
					likes: Array.isArray(r.likes) ? r.likes.length : (r.likes || 0),
				};
			}),
		};
	});
};

// ── EVENT SELECTORS ─────────────────────────────────────────────────


export const getEventById = (id) => {
	if (!id) return null;
	const customEvents = JSON.parse(localStorage.getItem('aurevia_events') || '[]');
	let event = customEvents.find((e) => e.id.toString() === id.toString() || e._id?.toString() === id.toString());
	
	if (!event) {
		event = events.find((e) => e.id.toString() === id.toString() || e._id?.toString() === id.toString());
	}

	if (!event) return null;

	const creator = getUserById(event.creatorId);

	return {
		...event,
		_id: event.id,
		name: event.title || event.name,
		title: event.title || event.name,
		bannerImage: event.banner || event.bannerImage,
		description: event.about || event.description,
		maxCapacity: event.capacity || event.maxCapacity,
		registeredCount: Array.isArray(event.registeredUsers) ? event.registeredUsers.length : (event.registeredCount || 0),
		creatorName: creator ? creator.name : event.creatorName,
		isLive: event.status === 'live' || event.isLive || false,
	};
};

export const getAllEvents = () => {
	const customEvents = JSON.parse(localStorage.getItem('aurevia_events') || '[]');
	const combined = [...customEvents];
	
	// Add default events not already customized
	events.forEach((de) => {
		if (!combined.some((ce) => ce.id.toString() === de.id.toString())) {
			combined.push(de);
		}
	});

	return combined.map((e) => getEventById(e.id)).filter(Boolean);
};

export const getUpcomingEvents = () => {
	return getAllEvents().filter((e) => 
		e.status === 'approved' && 
		!e.isLive && 
		e.status !== 'live' && 
		!isEventEnded(e)
	);
};

export const getLiveEvents = () => {
	return getAllEvents().filter((e) => e.isLive);
};

// ── NOTIFICATION SELECTORS ──────────────────────────────────────────

export const getNotifications = (userId) => {
	const stored = localStorage.getItem('aurevia_notifications_v2');
	let notifs = stored ? JSON.parse(stored) : notifications;
	
	// Map to UI-friendly structure
	return notifs.map((n) => {
		const sender = getUserById(n.senderId);
		return {
			...n,
			_id: n.id,
			type: n.type === 'syncRequest' ? 'sync_request' : 
			      n.type === 'postLike' ? 'post_like' : 
			      n.type === 'postComment' ? 'comment' : 
			      n.type === 'tagged' ? 'mention' : 
			      n.type === 'eventApproved' ? 'event_alert' : 
			      n.type === 'eventRejected' ? 'event_alert' : 
			      n.type === 'eventReminder' ? 'event_reminder' : n.type,
			sender: sender ? {
				id: sender.id,
				name: sender.name,
				avatar: sender.avatar,
				designation: sender.designation,
			} : null,
			requestId: n.type === 'syncRequest' ? n.relatedId : null,
			relatedPostId: (n.type === 'postLike' || n.type === 'postComment' || n.type === 'tagged') ? n.relatedId : null,
			relatedCommentId: n.type === 'postComment' ? n.relatedId : null,
			relatedEventId: (n.type === 'eventApproved' || n.type === 'eventReminder') ? n.relatedId : null,
		};
	});
};
