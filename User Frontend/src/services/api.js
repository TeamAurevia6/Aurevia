/**
 * API Service — Mock API layer that resolves from lib/data.js
 *
 * In production, swap mock resolvers for real Axios calls.
 * Every helper returns { data: ... } to match Axios response shape.
 */
import { DEFAULT_EVENTS } from "../lib/mockEvents";
import { getToken } from './authService';
import { MOCK_POSTS, MOCK_COMMENTS, MOCK_MY_EVENTS, MOCK_UPCOMING_EVENTS, MOCK_PROFILE_SUGGESTIONS, MOCK_ALUMNI_SUGGESTIONS } from "@/lib/dashboardMock";
import { MOCK_NOTIFICATIONS } from "@/lib/mockNotifications";
import axios from 'axios';

// Chat API Axios configuration
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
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

// ── Public API (Axios-compatible shape) ────────────────────────────

const api = {
	async get(url) {
		void authHeaders(); // would be used in real calls
		await delay(300);

		// Posts
		if (url === '/api/posts' || url === '/posts') {
			const customPosts = JSON.parse(localStorage.getItem("aurevia_posts") || "[]");
			return { data: [...customPosts, ...MOCK_POSTS] };
		}

		// Comments for a post
		const commentsMatch = url.match(/\/api\/comments\/(\d+)$|\/comments\/(\d+)$/);
		if (commentsMatch) {
			const postId = commentsMatch[1] || commentsMatch[2];
			return { data: MOCK_COMMENTS[postId] || [] };
		}

		// Suggestions
		if (url.includes('/suggestions/alumni')) {
			return { data: MOCK_ALUMNI_SUGGESTIONS };
		}
		if (url.includes('/suggestions/profiles')) {
			return { data: MOCK_PROFILE_SUGGESTIONS };
		}

		// Events
		if (url.includes('/events/upcoming')) {
			return { data: MOCK_UPCOMING_EVENTS };
		}
		if (url.includes('/events/my')) {
			return { data: MOCK_MY_EVENTS };
		}

		// User suggestions (generic)
		if (url.includes('/users/suggestions')) {
			return { data: MOCK_ALUMNI_SUGGESTIONS.slice(0, 5) };
		}

		// Notifications
		if (url === '/api/notifications') {
			const stored = localStorage.getItem('aurevia_notifications_v2');
			if (stored) {
				return { data: JSON.parse(stored) };
			}
			// Seed mock data on first access
			localStorage.setItem('aurevia_notifications_v2', JSON.stringify(MOCK_NOTIFICATIONS));
			return { data: MOCK_NOTIFICATIONS };
		}

		if (url === '/api/notifications/unread-count') {
			const stored = localStorage.getItem('aurevia_notifications_v2');
			const notifs = stored ? JSON.parse(stored) : MOCK_NOTIFICATIONS;
			const count = notifs.filter((n) => !n.isRead).length;
			return { data: { count } };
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

		// Pin comment
		if (url.includes('/pin')) {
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

		return { data: { success: true } };
	},

	events: {
		list: () => {
			return new Promise((resolve) => {
				setTimeout(() => {
					cleanEndedEvents();
					const events = getDB("aurevia_events", DEFAULT_EVENTS);
					// Filter for only approved and posted events to show to general public
					const approved = events.filter((e) => e.status === "approved" && e.isPosted);
					resolve(approved);
				}, 400);
			});
		},
		getById: (id) => {
			return new Promise((resolve, reject) => {
				setTimeout(() => {
					cleanEndedEvents();
					const events = getDB("aurevia_events", DEFAULT_EVENTS);
					const event = events.find((e) => e.id === id || e._id === id);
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
					const events = getDB("aurevia_events", DEFAULT_EVENTS);
					const currentUser = JSON.parse(localStorage.getItem("user") || sessionStorage.getItem("user") || "{}");
					const my = events.filter((e) => e.creatorId === currentUser.id);
					resolve(my);
				}, 300);
			});
		},
		registered: () => {
			return new Promise((resolve) => {
				setTimeout(() => {
					cleanEndedEvents();
					const registeredIds = getDB("aurevia_registered_events", []);
					const events = getDB("aurevia_events", DEFAULT_EVENTS);
					const registeredEvents = events.filter((e) =>
						registeredIds.includes(e.id),
					);
					resolve(registeredEvents);
				}, 300);
			});
		},
		create: (payload) => {
			return new Promise((resolve) => {
				setTimeout(() => {
					const events = getDB("aurevia_events", DEFAULT_EVENTS);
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

					events.push(newEvent);
					setDB("aurevia_events", events);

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
					const events = getDB("aurevia_events", DEFAULT_EVENTS);
					const index = events.findIndex((e) => e.id === id);
					if (index !== -1) {
						events[index] = {
							...events[index],
							...payload,
							// If mode changed to Offline, clear meetingLink
							meetingLink:
								payload.mode === "Offline"
									? null
									: payload.meetingLink || events[index].meetingLink,
						};
						setDB("aurevia_events", events);
						resolve({ success: true, event: events[index] });
					} else {
						reject(new Error("Event not found"));
					}
				}, 400);
			});
		},
		goLive: (id, meetingLink) => {
			return new Promise((resolve, reject) => {
				setTimeout(() => {
					const events = getDB("aurevia_events", DEFAULT_EVENTS);
					const index = events.findIndex((e) => e.id === id);
					if (index !== -1) {
						events[index].isLive = true;
						events[index].liveAt = new Date().toISOString();
						if (events[index].mode === "Online" && meetingLink) {
							events[index].meetingLink = meetingLink;
						}
						setDB("aurevia_events", events);

						// Trigger notification
						api.notifications.add({
							type: "eventLive",
							message: `The event "${events[index].title}" is now LIVE!`,
							metadata: { eventId: events[index].id },
						});

						resolve({ success: true, event: events[index] });
					} else {
						reject(new Error("Event not found"));
					}
				}, 300);
			});
		},
		postEvent: (id, meetingLink) => {
			return new Promise((resolve, reject) => {
				setTimeout(() => {
					const events = getDB("aurevia_events", DEFAULT_EVENTS);
					const index = events.findIndex((e) => e.id === id);
					if (index !== -1) {
						if (events[index].mode === "Online") {
							if (!meetingLink || !meetingLink.trim().startsWith("http")) {
								reject(new Error("A valid Meeting Link URL must be provided."));
								return;
							}
							events[index].meetingLink = meetingLink;
						}
						events[index].isPosted = true;
						setDB("aurevia_events", events);
						resolve({ success: true, event: events[index] });
					} else {
						reject(new Error("Event not found"));
					}
				}, 300);
			});
		},
		simulateApprove: (id) => {
			return new Promise((resolve, reject) => {
				setTimeout(() => {
					const events = getDB("aurevia_events", DEFAULT_EVENTS);
					const index = events.findIndex((e) => e.id === id);
					if (index !== -1) {
						events[index].status = "approved";
						setDB("aurevia_events", events);
						resolve({ success: true, event: events[index] });
					} else {
						reject(new Error("Event not found"));
					}
				}, 300);
			});
		},
		delete: (id) => {
			return new Promise((resolve, reject) => {
				setTimeout(() => {
					const events = getDB("aurevia_events", DEFAULT_EVENTS);
					const index = events.findIndex((e) => e.id === id);
					if (index !== -1) {
						events.splice(index, 1);
						setDB("aurevia_events", events);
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
					const events = getDB("aurevia_events", DEFAULT_EVENTS);
					const index = events.findIndex((e) => e.id === id);
					if (index === -1) {
						reject(new Error("Event not found"));
						return;
					}

					const event = events[index];
					if (event.registeredCount >= event.maxCapacity) {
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
					event.registeredCount += 1;
					setDB("aurevia_events", events);

					// Trigger notification
					api.notifications.add({
						type: "eventRegistered",
						message: `Successfully registered for "${event.title}"! See you there.`,
						metadata: { eventId: event.id },
					});

					resolve({ success: true, event });
				}, 400);
			});
		},
	},

	notifications: {
		add: (payload) => {
			return new Promise((resolve) => {
				setTimeout(() => {
					const notifications = getDB("aurevia_notifications", []);
					const newNotif = {
						id: `notif-${Date.now()}`,
						...payload,
						read: false,
						createdAt: new Date().toISOString(),
					};
					notifications.push(newNotif);
					setDB("aurevia_notifications", notifications);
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
