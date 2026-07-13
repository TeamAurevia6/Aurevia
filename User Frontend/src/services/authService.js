import axios from 'axios';

const getCookie = (name) => {
	const value = `; ${document.cookie}`;
	const parts = value.split(`; ${name}=`);
	if (parts.length === 2) return decodeURIComponent(parts.pop().split(';').shift());
	return null;
};

export const getToken = () => {
	return sessionStorage.getItem('token');
};

export const getUser = () => {
	const raw = sessionStorage.getItem('user');
	return raw ? JSON.parse(raw) : null;
};

export const isAuthenticated = () => !!getToken();

export const logout = async () => {
	const token = getToken();
	const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

	// Clear session storage immediately so that client-side route guards and redirects
	// recognize the user is logged out right away.
	sessionStorage.removeItem('token');
	sessionStorage.removeItem('user');
	sessionStorage.removeItem('demoMode');

	try {
		if (token) {
			await axios.post(`${API_URL}/api/auth/logout`, {}, {
				headers: { Authorization: `Bearer ${token}` }
			});
		}
	} catch (e) {
		console.error("Backend logout error:", e);
	}
};

export const login = async (email, password) => {
	sessionStorage.removeItem('token');
	sessionStorage.removeItem('user');
	
	let isMaintenance = false;
	try {
		const cookieVal = getCookie('aurevia_maintenance_mode');
		isMaintenance = cookieVal ? JSON.parse(cookieVal) : false;
	} catch (e) {}

	if (isMaintenance) {
		throw {
			response: {
				data: {
					message:
						'Platform is currently under maintenance. Please try again later.',
				},
			},
		};
	}

	const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
	const response = await axios.post(`${API_URL}/api/auth/login`, {
		email,
		password,
	});

	if (response.data && response.data.token) {
		const user = response.data.user;
		sessionStorage.setItem('token', response.data.token);
		sessionStorage.setItem('user', JSON.stringify(user));
	}
	return response.data;
};

export const getCurrentUser = () => {
	const userStr = sessionStorage.getItem('user');
	if (!userStr) return null;
	return JSON.parse(userStr);
};

export const updateCurrentUser = (updates) => {
  const user = getCurrentUser();
  if (user) {
    const updatedUser = { ...user, ...updates };
    sessionStorage.setItem('user', JSON.stringify(updatedUser));
    return updatedUser;
  }
  return null;
};
