import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const api = axios.create({
	baseURL: API_URL,
	headers: {
		'Content-Type': 'application/json',
	},
});

// Request Interceptor: Inject JWT token from localStorage
api.interceptors.request.use(
	(config) => {
		const token = localStorage.getItem('admin_token');
		if (token) {
			config.headers.Authorization = `Bearer ${token}`;
		}
		return config;
	},
	(error) => {
		return Promise.reject(error);
	}
);

// Response Interceptor: Handle auth errors (e.g. 401)
api.interceptors.response.use(
	(response) => {
		return response;
	},
	(error) => {
		if (error.response && error.response.status === 401) {
			localStorage.removeItem('admin_token');
			localStorage.removeItem('admin_user');
			
			// Don't loop-redirect if they're already on the login page
			if (!window.location.pathname.includes('/admin/login')) {
				window.location.href = '/admin/login';
			}
		}
		return Promise.reject(error);
	}
);

export default api;
