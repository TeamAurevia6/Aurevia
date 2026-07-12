import axios from 'axios';
import { toast } from 'sonner';
import { getToken, updateCurrentUser } from './authService';
import { skills as skillsDB } from '../data/skills';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const realAxios = axios.create({
	baseURL: API_URL,
});

realAxios.interceptors.request.use((config) => {
	const token = getToken();
	if (token) {
		config.headers.Authorization = `Bearer ${token}`;
	}
	return config;
});

realAxios.interceptors.response.use(
	(response) => {
		if (sessionStorage.getItem('demoMode')) {
			const method = response.config?.method?.toLowerCase();
			if (['post', 'put', 'delete', 'patch'].includes(method)) {
				toast.error('You are in Demo Mode. Changes are disabled.', {
					id: 'demo-mode-action-warning'
				});
			}
		}
		return response;
	},
	async (error) => {
		if (error.response && error.response.status === 403) {
			const msg = error.response.data?.message || '';
			if (msg.toLowerCase().includes('suspended') || msg.toLowerCase().includes('spectator')) {
				try {
					const token = getToken();
					if (token) {
						const meRes = await axios.get(`${API_URL}/api/me`, {
							headers: { Authorization: `Bearer ${token}` }
						});
						if (meRes.data && meRes.data.user) {
							updateCurrentUser(meRes.data.user);
							window.dispatchEvent(new Event('aurevia_user_updated'));
						}
					}
				} catch (e) {
					console.error("Failed to fetch user status on 403:", e);
				}
			}
		}
		if (error.response && error.response.status === 503) {
			const expires = new Date(Date.now() + 7 * 864e5).toUTCString();
			document.cookie = `aurevia_maintenance_mode=true; expires=${expires}; path=/`;
			window.dispatchEvent(new Event('aurevia_maintenance_detected'));
		}
		return Promise.reject(error);
	}
);

const api = {
	async get(url, config) {
		// Skills Search (static autocomplete suggestion)
		if (url.includes('/api/skills/search') || url.includes('/skills/search')) {
			const queryMatch = url.match(/[?&]q=([^&]+)/);
			const q = queryMatch ? decodeURIComponent(queryMatch[1]).toLowerCase() : '';
			const matched = skillsDB.filter(s => s.toLowerCase().includes(q));
			return { data: matched };
		}

		// Replace followers/following with connections for backend mapping
		if (url.includes('/api/users/followers/') || url.includes('/api/users/following/')) {
			url = url.replace('/api/users/followers/', '/api/users/connections/').replace('/api/users/following/', '/api/users/connections/');
		}

		return realAxios.get(url, config);
	},

	async post(url, body, config) {
		return realAxios.post(url, body, config);
	},

	async patch(url, body, config) {
		return realAxios.patch(url, body, config);
	},

	async delete(url, config) {
		return realAxios.delete(url, config);
	},

	events: {
		list: async () => {
			const res = await realAxios.get('/api/events');
			return res.data;
		},
		getById: async (id) => {
			const res = await realAxios.get(`/api/events/${id}`);
			return res.data;
		},
		myEvents: async () => {
			const res = await realAxios.get('/api/events/my');
			return res.data;
		},
		registered: async () => {
			const res = await realAxios.get('/api/events/registered');
			return res.data;
		},
		create: async (payload) => {
			const res = await realAxios.post('/api/events', payload);
			return res.data;
		},
		update: async (id, payload) => {
			const res = await realAxios.patch(`/api/events/${id}`, payload);
			return res.data;
		},
		goLive: async (id, meetingLink) => {
			const res = await realAxios.patch(`/api/events/${id}/go-live`, { meetingLink });
			return res.data;
		},
		postEvent: async (id, meetingLink) => {
			const res = await realAxios.patch(`/api/events/${id}/post`, { meetingLink });
			return res.data;
		},
		delete: async (id) => {
			const res = await realAxios.delete(`/api/events/${id}`);
			return res.data;
		},
		register: async (id) => {
			const res = await realAxios.post(`/api/events/${id}/register`);
			return res.data;
		},
	},

	notifications: {
		add: async () => {
			// Stub: Notifications are automatically created in backend
			return { success: true };
		},
	},

	chats: {
		getMessages: async (userId) => {
			const res = await realAxios.get(`/api/chats/${userId}/messages`);
			return res.data;
		},
		sendMessage: async (payload) => {
			const res = await realAxios.post('/api/chats/message', payload);
			return res.data;
		},
		markSeen: async (userId) => {
			const res = await realAxios.patch(`/api/chats/${userId}/mark-seen`);
			return res.data;
		},
		readAll: async () => {
			const res = await realAxios.patch('/api/chats/read-all');
			return res.data;
		},
		mute: async () => {
			const res = await realAxios.patch('/api/chats/mute');
			return res.data;
		},
		getConversations: async () => {
			const res = await realAxios.get('/api/chats/conversations');
			return res.data;
		},
		getUnreadCount: async () => {
			const res = await realAxios.get('/api/chats/unread-count');
			return res.data;
		},
	},
};

export default api;
