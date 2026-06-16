import { getToken } from './authService';
import { 
	getUserById, 
	getAllUsers, 
	getFollowers, 
	getFollowing, 
	getPostById as selectPostById, 
	getAllPosts, 
	getSavedPosts, 
	getCommentsByPost, 
	getEventById, 
	getAllEvents, 
	getUpcomingEvents, 
	getLiveEvents, 
	getNotifications as selectNotifications 
} from '../utils/selectors';
import { skills as skillsDB } from '../data/skills';
import { events } from '../data/events';
import { notifications } from '../data/notifications';
import axios from 'axios';


// Chat API Axios configuration
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
const chatAxios = axios.create({
	baseURL: `${API_URL}/api/chats`,
});

chatAxios.interceptors.request.use((config) => {
	const token = getToken();
	if (token) {
		config.headers.Authorization = `Bearer ${token}`;
	}
	return config;
});

// ── Helpers ────────────────────────────────────────────────────────

function delay(ms = 400) {
	return new Promise((r) => setTimeout(r, ms));
}

function authHeaders() {
	const token = getToken();
	return token ? { Authorization: `Bearer ${token}` } : {};
}

const getEventEndDateTime = (event) => {
  try {
    if (!event.date) return new Date();
    let startTimeStr = '12:00 PM';
    let endTimeStr = '01:00 PM';
    if (event.time) {
      const parts = event.time.includes(' – ') ? event.time.split(' – ') : event.time.split('-');
      if (parts[0]) startTimeStr = parts[0].trim();
      if (parts[1]) {
        endTimeStr = parts[1].replace('(next day)', '').trim();
      } else {
        const startDateTime = new Date(`${event.date} ${startTimeStr}`);
        return new Date(startDateTime.getTime() + 60 * 60 * 1000);
      }
    }
    
    let eventEndDateStr = event.date;
    const crossesMidnight = (event.time && event.time.includes('(next day)')) || 
                           (startTimeStr.toLowerCase().includes('pm') && endTimeStr.toLowerCase().includes('am'));
    if (crossesMidnight) {
      const d = new Date(event.date);
      d.setDate(d.getDate() + 1);
      eventEndDateStr = d.toISOString().split('T')[0];
    }
    
    const endDateTime = new Date(`${eventEndDateStr} ${endTimeStr}`);
    if (isNaN(endDateTime.getTime())) {
      const startDateTime = new Date(`${event.date} ${startTimeStr}`);
      return new Date(startDateTime.getTime() + 2 * 60 * 60 * 1000);
    }
    return endDateTime;
  } catch {
    return new Date();
  }
};

const isEventEnded = (event) => {
  const endDateTime = getEventEndDateTime(event);
  return Date.now() > endDateTime.getTime();
};

function cleanEndedEvents() {
	try {
		const eventsStr = localStorage.getItem("aurevia_events");
		if (eventsStr) {
			const events = JSON.parse(eventsStr);
			const activeEvents = events.filter((e) => !isEventEnded(e));
			if (activeEvents.length !== events.length) {
				localStorage.setItem("aurevia_events", JSON.stringify(activeEvents));
				const regStr = localStorage.getItem("aurevia_registered_events");
				if (regStr) {
					const registeredIds = JSON.parse(regStr);
					const activeIds = registeredIds.filter(id => activeEvents.some(ae => ae.id === id));
					localStorage.setItem("aurevia_registered_events", JSON.stringify(activeIds));
				}
			}
		}
	} catch (err) {
		console.error("cleanEndedEvents error:", err);
	}
}

const getDB = (key, defaultVal) => {
	try {
		const val = localStorage.getItem(key);
		if (!val) {
			const seeded = defaultVal.map(e => {
				if (key === "aurevia_events") {
					return { ...e, isPosted: true };
				}
				return e;
			});
			localStorage.setItem(key, JSON.stringify(seeded));
			return seeded;
		}
		const parsed = JSON.parse(val);
		if (key === "aurevia_events") {
			let modified = false;
			const updated = parsed.map(e => {
				if (e.status === "approved" && e.isPosted === undefined) {
					modified = true;
					return { ...e, isPosted: true };
				}
				return e;
			});
			if (modified) {
				localStorage.setItem(key, JSON.stringify(updated));
				return updated;
			}
		}
		return parsed;
	} catch {
		return defaultVal;
	}
};

const setDB = (key, val) => {
	localStorage.setItem(key, JSON.stringify(val));
};

function getPostById(postId) {
	return selectPostById(postId);
}

// ── Public API (Axios-compatible shape) ────────────────────────────

const api = {
	async get(url) {
		void authHeaders(); // would be used in real calls
		await delay(300);

		// Posts
		if (url === '/api/posts' || url === '/posts') {
			const combined = getAllPosts();
			combined.sort((a, b) => {
				if (a.isPinned && !b.isPinned) return -1;
				if (!a.isPinned && b.isPinned) return 1;
				return 0;
			});
			return { data: combined };
		}

		// Comments for a post
		const commentsMatch = url.match(/\/api\/comments\/([^/]+)$|\/comments\/([^/]+)$/);
		if (commentsMatch) {
			const postId = commentsMatch[1] || commentsMatch[2];
			return { data: getCommentsByPost(postId) };
		}

		// Suggestions
		if (url.includes('/suggestions/alumni')) {
			const alumniSuggestions = getAllUsers().filter(u => u.role === 'alumni' && u.id !== 'u_alumni_1').slice(0, 8);
			return { data: alumniSuggestions };
		}
		if (url.includes('/suggestions/profiles')) {
			const studentSuggestions = getAllUsers().filter(u => u.role === 'student' && u.id !== 'u_student_1').slice(0, 6);
			return { data: studentSuggestions };
		}

		// Events
		if (url.includes('/events/upcoming')) {
			return { data: getUpcomingEvents() };
		}
		if (url.includes('/events/my')) {
			const currentUser = JSON.parse(localStorage.getItem("user") || sessionStorage.getItem("user") || "{}");
			const my = getAllEvents().filter((e) => e.creatorId === currentUser.id);
			return { data: my };
		}

		// User suggestions (generic)
		if (url.includes('/users/suggestions')) {
			const alumniSuggestions = getAllUsers().filter(u => u.role === 'alumni' && u.id !== 'u_alumni_1').slice(0, 5);
			return { data: alumniSuggestions };
		}

		// Notifications
		if (url === '/api/notifications') {
			const notifs = selectNotifications();
			return { data: notifs };
		}

		if (url === '/api/notifications/unread-count') {
			const notifs = selectNotifications();
			const count = notifs.filter((n) => !n.isRead).length;
			return { data: { count } };
		}

		// Skills Search
		if (url.includes('/api/skills/search')) {
			const queryMatch = url.match(/[?&]q=([^&]+)/);
			const q = queryMatch ? decodeURIComponent(queryMatch[1]).toLowerCase() : '';
			const matched = skillsDB.filter(s => s.toLowerCase().includes(q));
			return { data: matched };
		}

		// Saved Posts GET
		if (url === '/api/posts/saved') {
			const currentUser = JSON.parse(localStorage.getItem("user") || sessionStorage.getItem("user") || "{}");
			return { data: getSavedPosts(currentUser.id) };
		}

		// Followers GET
		const followersMatch = url.match(/\/api\/users\/followers\/([^/]+)$/);
		if (followersMatch) {
			const id = followersMatch[1];
			return { data: getFollowers(id) };
		}

		// Following GET
		const followingMatch = url.match(/\/api\/users\/following\/([^/]+)$/);
		if (followingMatch) {
			const id = followingMatch[1];
			return { data: getFollowing(id) };
		}

		// Profiles
		const profileMatch = url.match(/\/api\/profile\/([^/]+)$/);
		if (profileMatch) {
			const id = profileMatch[1];
			const profile = getUserById(id);
			return { data: profile };
		}

		return { data: [] };
	},

	async post(url, body) {
		void authHeaders();
		await delay(300);

		// Create comment
		if (url.includes('/comments/create')) {
			const newComment = {
				_id: `c_${Date.now()}`,
				user: {
					id: body?.userId || 'me',
					name: body?.userName || 'You',
					avatar: null,
				},
				content: body?.content || '',
				createdAt: 'Just now',
				likes: 0,
				isPinned: false,
				replies: [],
			};
			return { data: newComment };
		}

		// Like comment
		if (url.includes('/like')) {
			return { data: { success: true } };
		}

		// Report comment
		if (url.includes('/report')) {
			return { data: { success: true } };
		}

		// Save post
		if (url === '/api/posts/save') {
			const { postId } = body;
			const savedIds = JSON.parse(localStorage.getItem("aurevia_saved_posts") || "[]");
			if (!savedIds.includes(postId.toString())) {
				savedIds.push(postId.toString());
				localStorage.setItem("aurevia_saved_posts", JSON.stringify(savedIds));
			}
			return { data: { success: true } };
		}

		// Connection request
		if (url.includes('/connections/request')) {
			return { data: { success: true, message: 'Sync request sent!' } };
		}

		return { data: { success: true } };
	},

	async patch(url, body) {
		void authHeaders();
		await delay(300);

		// Mark all notifications as read
		if (url === '/api/notifications/mark-all-read') {
			const stored = localStorage.getItem('aurevia_notifications_v2');
			if (stored) {
				const notifs = JSON.parse(stored).map((n) => ({ ...n, isRead: true }));
				localStorage.setItem('aurevia_notifications_v2', JSON.stringify(notifs));
			}
			return { data: { success: true } };
		}

		// Clear all notifications
		if (url === '/api/notifications/clear-all') {
			localStorage.setItem('aurevia_notifications_v2', JSON.stringify([]));
			return { data: { success: true } };
		}

		// Mark single notification as read
		const markReadMatch = url.match(/\/api\/notifications\/(.+)\/read$/);
		if (markReadMatch) {
			const notifId = markReadMatch[1];
			const stored = localStorage.getItem('aurevia_notifications_v2');
			if (stored) {
				const notifs = JSON.parse(stored).map((n) =>
					n._id === notifId ? { ...n, isRead: true } : n
				);
				localStorage.setItem('aurevia_notifications_v2', JSON.stringify(notifs));
			}
			return { data: { success: true } };
		}

		// Connection respond (accept/reject)
		if (url.includes('/connections/respond')) {
			return { data: { success: true, action: body?.action } };
		}

		// Pin Post (PATCH /api/posts/:id/pin) — must come before generic /pin check
		const pinMatch = url.match(/\/api\/posts\/([^/]+)\/pin$/);
		if (pinMatch) {
			const postId = pinMatch[1];
			const customPosts = JSON.parse(localStorage.getItem("aurevia_posts") || "[]");
			const postIndex = customPosts.findIndex(p => p.id.toString() === postId.toString());
			if (postIndex !== -1) {
				customPosts.forEach(p => {
					if (p.id.toString() !== postId.toString()) p.isPinned = false;
				});
				customPosts[postIndex].isPinned = !customPosts[postIndex].isPinned;
				localStorage.setItem("aurevia_posts", JSON.stringify(customPosts));
				return { data: customPosts[postIndex] };
			} else {
				const originalPost = MOCK_POSTS.find(p => p.id.toString() === postId.toString());
				if (originalPost) {
					const newPost = { ...originalPost, isPinned: true };
					customPosts.forEach(p => p.isPinned = false);
					customPosts.push(newPost);
					localStorage.setItem("aurevia_posts", JSON.stringify(customPosts));
					return { data: newPost };
				}
			}
			return { data: { success: false } };
		}

		// Pin comment (generic — only for comment pin URLs)
		if (url.includes('/comments/') && url.includes('/pin')) {
			return { data: { success: true } };
		}

		// Edit comment
		if (url.includes('/comments/')) {
			return {
				data: {
					success: true,
					content: body?.content || '',
				},
			};
		}

		// Update Profile Section (PATCH /api/profile/update)
		if (url === '/api/profile/update') {
			const currentUser = JSON.parse(sessionStorage.getItem('user') || localStorage.getItem('user') || '{}');
			const profiles = JSON.parse(localStorage.getItem("aurevia_profiles_v2") || "[]");
			const index = profiles.findIndex(p => p.id.toString() === currentUser.id?.toString());
			if (index !== -1) {
				const { section, data } = body;
				if (section === 'about') {
					profiles[index].about = data.about;
				} else if (section === 'experience') {
					profiles[index].experiences = data.experiences;
				} else if (section === 'skills') {
					profiles[index].skills = data.skills;
				} else if (section === 'featured') {
					profiles[index].featuredItems = data.featuredItems;
				}
				localStorage.setItem("aurevia_profiles_v2", JSON.stringify(profiles));
				return { data: profiles[index] };
			}
			return { data: { success: false } };
		}

		// Edit Post Text (PATCH /api/posts/:id)
		const editPostMatch = url.match(/\/api\/posts\/([^/]+)$/);
		if (editPostMatch) {
			const postId = editPostMatch[1];
			const customPosts = JSON.parse(localStorage.getItem("aurevia_posts") || "[]");
			const postIndex = customPosts.findIndex(p => p.id.toString() === postId.toString());
			if (postIndex !== -1) {
				customPosts[postIndex] = { ...customPosts[postIndex], ...body };
				localStorage.setItem("aurevia_posts", JSON.stringify(customPosts));
				return { data: customPosts[postIndex] };
			} else {
				const originalPost = MOCK_POSTS.find(p => p.id.toString() === postId.toString());
				if (originalPost) {
					const newPost = { ...originalPost, ...body };
					customPosts.push(newPost);
					localStorage.setItem("aurevia_posts", JSON.stringify(customPosts));
					return { data: newPost };
				}
			}
			return { data: { success: false } };
		}

		// Update Profile
		const profileMatch = url.match(/\/api\/profile\/([^/]+)$/);
		if (profileMatch) {
			const id = profileMatch[1];
			const profiles = JSON.parse(localStorage.getItem("aurevia_profiles_v2") || "[]");
			const index = profiles.findIndex(p => p.id.toString() === id.toString());
			if (index !== -1) {
				profiles[index] = { ...profiles[index], ...body };
				localStorage.setItem("aurevia_profiles_v2", JSON.stringify(profiles));
				return { data: profiles[index] };
			}
			return { data: { success: false } };
		}

		return { data: { success: true } };
	},

	async delete(url) {
		void authHeaders();
		await delay(300);

		// Unsave Post (DELETE /api/posts/unsave/:id)
		const unsaveMatch = url.match(/\/api\/posts\/unsave\/([^/]+)$/);
		if (unsaveMatch) {
			const postId = unsaveMatch[1];
			const savedIds = JSON.parse(localStorage.getItem("aurevia_saved_posts") || "[]");
			const updated = savedIds.filter(id => id.toString() !== postId.toString());
			localStorage.setItem("aurevia_saved_posts", JSON.stringify(updated));
			return { data: { success: true } };
		}

		// Delete Post (DELETE /api/posts/:id)
		const deletePostMatch = url.match(/\/api\/posts\/([^/]+)$/);
		if (deletePostMatch) {
			const postId = deletePostMatch[1];
			const customPosts = JSON.parse(localStorage.getItem("aurevia_posts") || "[]");
			const updatedPosts = customPosts.filter(p => p.id.toString() !== postId.toString());
			
			const deletedMockIds = JSON.parse(localStorage.getItem("aurevia_deleted_posts") || "[]");
			deletedMockIds.push(postId);
			localStorage.setItem("aurevia_deleted_posts", JSON.stringify(deletedMockIds));
			localStorage.setItem("aurevia_posts", JSON.stringify(updatedPosts));
			return { data: { success: true } };
		}

		return { data: { success: true } };
	},

	events: {
		list: () => {
			return new Promise((resolve) => {
				setTimeout(() => {
					cleanEndedEvents();
					const evts = getDB("aurevia_events", events);
					// Filter for only approved and posted events to show to general public
					const approved = evts.filter((e) => e.status === "approved" && e.isPosted);
					resolve(approved);
				}, 400);
			});
		},
		getById: (id) => {
			return new Promise((resolve, reject) => {
				setTimeout(() => {
					cleanEndedEvents();
					const evts = getDB("aurevia_events", events);
					const event = evts.find((e) => e.id === id || e._id === id);
					if (event) {
						resolve(event);
					} else {
						reject(new Error("Event not found"));
					}
				}, 300);
			});
		},
		myEvents: () => {
			return new Promise((resolve) => {
				setTimeout(() => {
					cleanEndedEvents();
					const evts = getDB("aurevia_events", events);
					const currentUser = JSON.parse(localStorage.getItem("user") || sessionStorage.getItem("user") || "{}");
					const my = evts.filter((e) => e.creatorId === currentUser.id);
					resolve(my);
				}, 300);
			});
		},
		registered: () => {
			return new Promise((resolve) => {
				setTimeout(() => {
					cleanEndedEvents();
					const registeredIds = getDB("aurevia_registered_events", []);
					const evts = getDB("aurevia_events", events);
					const registeredEvents = evts.filter((e) =>
						registeredIds.includes(e.id),
					);
					resolve(registeredEvents);
				}, 300);
			});
		},
		create: (payload) => {
			return new Promise((resolve) => {
				setTimeout(() => {
					const evts = getDB("aurevia_events", events);
					const currentUser = JSON.parse(localStorage.getItem("user") || sessionStorage.getItem("user") || "{}");

					const newEvent = {
						...payload,
						id: `evt-${Date.now()}`,
						_id: `evt-${Date.now()}`,
						registeredCount: 0,
						creatorId: currentUser.id,
						creatorName: currentUser.name,
						status: "pending", // Pending approval
						isLive: false,
						isPosted: false, // Not posted yet
						meetingLink:
							payload.mode === "Online" ? payload.meetingLink || "" : null,
					};

					evts.push(newEvent);
					setDB("aurevia_events", evts);

					// Add eventCreated notification
					api.notifications.add({
						type: "eventCreated",
						message: `New event "${newEvent.title}" submitted for admin approval by ${currentUser.name}.`,
						metadata: { eventId: newEvent.id },
					});

					resolve({ success: true, event: newEvent });
				}, 500);
			});
		},
		update: (id, payload) => {
			return new Promise((resolve, reject) => {
				setTimeout(() => {
					const evts = getDB("aurevia_events", events);
					const index = evts.findIndex((e) => e.id === id);
					if (index !== -1) {
						evts[index] = {
							...evts[index],
							...payload,
							// If mode changed to Offline, clear meetingLink
							meetingLink:
								payload.mode === "Offline"
									? null
									: payload.meetingLink || evts[index].meetingLink,
						};
						setDB("aurevia_events", evts);
						resolve({ success: true, event: evts[index] });
					} else {
						reject(new Error("Event not found"));
					}
				}, 400);
			});
		},
		goLive: (id, meetingLink) => {
			return new Promise((resolve, reject) => {
				setTimeout(() => {
					const evts = getDB("aurevia_events", events);
					const index = evts.findIndex((e) => e.id === id);
					if (index !== -1) {
						evts[index].isLive = true;
						evts[index].liveAt = new Date().toISOString();
						if (evts[index].mode === "Online" && meetingLink) {
							evts[index].meetingLink = meetingLink;
						}
						setDB("aurevia_events", evts);

						// Trigger notification
						api.notifications.add({
							type: "eventLive",
							message: `The event "${evts[index].title}" is now LIVE!`,
							metadata: { eventId: evts[index].id },
						});

						resolve({ success: true, event: evts[index] });
					} else {
						reject(new Error("Event not found"));
					}
				}, 300);
			});
		},
		postEvent: (id, meetingLink) => {
			return new Promise((resolve, reject) => {
				setTimeout(() => {
					const evts = getDB("aurevia_events", events);
					const index = evts.findIndex((e) => e.id === id);
					if (index !== -1) {
						if (evts[index].mode === "Online") {
							if (!meetingLink || !meetingLink.trim().startsWith("http")) {
								reject(new Error("A valid Meeting Link URL must be provided."));
								return;
							}
							evts[index].meetingLink = meetingLink;
						}
						evts[index].isPosted = true;
						setDB("aurevia_events", evts);
						resolve({ success: true, event: evts[index] });
					} else {
						reject(new Error("Event not found"));
					}
				}, 300);
			});
		},
		simulateApprove: (id) => {
			return new Promise((resolve, reject) => {
				setTimeout(() => {
					const evts = getDB("aurevia_events", events);
					const index = evts.findIndex((e) => e.id === id);
					if (index !== -1) {
						evts[index].status = "approved";
						setDB("aurevia_events", evts);
						resolve({ success: true, event: evts[index] });
					} else {
						reject(new Error("Event not found"));
					}
				}, 300);
			});
		},
		delete: (id) => {
			return new Promise((resolve, reject) => {
				setTimeout(() => {
					const evts = getDB("aurevia_events", events);
					const index = evts.findIndex((e) => e.id === id);
					if (index !== -1) {
						evts.splice(index, 1);
						setDB("aurevia_events", evts);
						resolve({ success: true });
					} else {
						reject(new Error("Event not found"));
					}
				}, 300);
			});
		},
		register: (id) => {
			return new Promise((resolve, reject) => {
				setTimeout(() => {
					const evts = getDB("aurevia_events", events);
					const index = evts.findIndex((e) => e.id === id);
					if (index === -1) {
						reject(new Error("Event not found"));
						return;
					}

					const eventObj = evts[index];
					if (eventObj.registeredCount >= eventObj.maxCapacity) {
						reject(new Error("Event is full"));
						return;
					}

					const registeredIds = getDB("aurevia_registered_events", []);
					if (registeredIds.includes(id)) {
						resolve({ success: true, message: "Already registered" });
						return;
					}

					registeredIds.push(id);
					setDB("aurevia_registered_events", registeredIds);

					// Increment registration count
					eventObj.registeredCount = (eventObj.registeredCount || 0) + 1;
					setDB("aurevia_events", evts);

					// Trigger notification
					api.notifications.add({
						type: "eventRegistered",
						message: `Successfully registered for "${eventObj.title}"! See you there.`,
						metadata: { eventId: eventObj.id },
					});

					resolve({ success: true, event: eventObj });
				}, 400);
			});
		},
	},

	notifications: {
		add: (payload) => {
			return new Promise((resolve) => {
				setTimeout(() => {
					const stored = localStorage.getItem('aurevia_notifications_v2');
					const currentNotifs = stored ? JSON.parse(stored) : notifications;
					const newNotif = {
						id: `notif-${Date.now()}`,
						_id: `notif-${Date.now()}`,
						...payload,
						read: false,
						isRead: false,
						createdAt: new Date().toISOString(),
					};
					currentNotifs.push(newNotif);
					localStorage.setItem('aurevia_notifications_v2', JSON.stringify(currentNotifs));
					resolve({ success: true, notification: newNotif });
				}, 100);
			});
		},
	},

	chats: {
		getMessages: async (userId) => {
			const res = await chatAxios.get(`/${userId}/messages`);
			return res.data;
		},
		sendMessage: async (payload) => {
			const res = await chatAxios.post('/message', payload);
			return res.data;
		},
		markSeen: async (userId) => {
			const res = await chatAxios.patch(`/${userId}/mark-seen`);
			return res.data;
		},
		readAll: async () => {
			const res = await chatAxios.patch('/read-all');
			return res.data;
		},
		mute: async () => {
			const res = await chatAxios.patch('/mute');
			return res.data;
		},
		getConversations: async () => {
			const res = await chatAxios.get('/conversations');
			return res.data;
		},
		getUnreadCount: async () => {
			const res = await chatAxios.get('/unread-count');
			return res.data;
		},
	},
};

export default api;
