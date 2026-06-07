/**
 * Auth Service — helpers for JWT-based authentication
 */

export const getToken = () => localStorage.getItem('token');

export const getUser = () => {
	try {
		const raw = localStorage.getItem('user');
		return raw ? JSON.parse(raw) : null;
	} catch {
		return null;
	}
};

export const isAuthenticated = () => !!getToken();

export const logout = () => {
	localStorage.removeItem('token');
	localStorage.removeItem('user');
};
