import { users } from '../data/users';
import { posts } from '../data/posts';
import { events } from '../data/events';
import { chats } from '../data/chats';
import { notifications } from '../data/notifications';
import { comments } from '../data/comments';
import { isEventEnded } from '../lib/eventHelpers';

const getUsersFromStorage = () => {
	let stored = localStorage.getItem('aurevia_profiles_v2');
	if (!stored) {
		localStorage.setItem('aurevia_profiles_v2', JSON.stringify(users));
		return users;
	}
	try {
		return JSON.parse(stored);
	} catch (e) {
		return users;
	}
};

export const getUserById = (id) => {
	if (!id) return null;
	const allUsers = getUsersFromStorage();
	const user = allUsers.find((u) => u.id.toString() === id.toString());
	if (!user) return null;
	
	// Dynamically resolve connection status from localStorage blocks if applicable
	const storedBlocked = JSON.parse(localStorage.getItem('aurevia_blocked_user_ids') || '[]');
	const userStr = localStorage.getItem('user') || sessionStorage.getItem('user');
	const myId = userStr ? JSON.parse(userStr).id : '';

	let syncStatus = user.syncStatus;
	if (myId) {
		const storedConn = localStorage.getItem(`aurevia_conn_${myId}_${user.id}`);
		if (storedConn) {
			syncStatus = storedConn;
		}
	}
	if (storedBlocked.includes(user.id.toString())) {
		syncStatus = 'blocked';
	}

	return {
		...user,
		avatar: user.profileImage || `https://i.pravatar.cc/150?u=${encodeURIComponent(user.email || user.name)}`,
		fullName: user.name,
		online: user.isOnline,
		blocked: storedBlocked.includes(user.id.toString()),
		connectionStatus: syncStatus === 'connected' || syncStatus === 'synced' ? 'synced' : (syncStatus === 'requested' || syncStatus === 'pending' ? 'pending' : 'none'),
	};
};

export const getAllUsers = () => {
	const allUsers = getUsersFromStorage();
	return allUsers.map((u) => getUserById(u.id));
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
	
	// 1. Check custom posts in localStorage first
	const customPosts = JSON.parse(localStorage.getItem('aurevia_posts') || '[]');
	let post = customPosts.find((p) => p.id.toString() === id.toString());
	
	if (!post) {
		// 2. Check mock posts database
		post = posts.find((p) => p.id.toString() === id.toString());
	}

	if (!post) return null;

	// Visibility check for direct lookup
	const userStr = localStorage.getItem('user') || sessionStorage.getItem('user');
	const currentUser = userStr ? JSON.parse(userStr) : null;
	const myId = currentUser ? currentUser.id.toString() : '';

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
	
	const filteredMocks = posts.filter(
		(p) => !deletedIds.includes(p.id.toString()) && !customPosts.some((cp) => cp.id.toString() === p.id.toString())
	);

	const combined = [...customPosts, ...filteredMocks];
	return combined.map((p) => getPostById(p.id)).filter(Boolean);
};

export const getSavedPosts = (userId) => {
	const savedIds = JSON.parse(localStorage.getItem('aurevia_saved_posts') || '[]');
	return savedIds.map((id) => getPostById(id)).filter(Boolean);
};

// ── COMMENT SELECTORS ───────────────────────────────────────────────

export const getCommentsByPost = (postId) => {
	if (!postId) return [];
	const filteredComments = comments.filter((c) => c.postId.toString() === postId.toString());
	return filteredComments.map((c) => {
		const commentator = getUserById(c.userId);
		return {
			...c,
			_id: c.id,
			user: commentator ? {
				id: commentator.id,
				name: commentator.name,
				avatar: commentator.avatar,
			} : { id: c.userId, name: 'User', avatar: null },
			content: c.text,
			likes: Array.isArray(c.likes) ? c.likes.length : (c.likes || 0),
			replies: (c.replies || []).map((r) => {
				const replier = getUserById(r.userId);
				return {
					...r,
					_id: r.id,
					user: replier ? {
						id: replier.id,
						name: replier.name,
						avatar: replier.avatar,
					} : { id: r.userId, name: 'User', avatar: null },
					content: r.text,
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
