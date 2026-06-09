/**
 * Shared State Service
 * Simple helper to save/get activities like posts and tags in localStorage.
 */

export const saveActivity = (type, data) => {
	try {
		const key = `aurevia_${type}`;
		const existing = JSON.parse(localStorage.getItem(key) || '[]');
		existing.unshift(data);
		localStorage.setItem(key, JSON.stringify(existing));
	} catch (error) {
		console.error('Failed to save activity to localStorage', error);
	}
};

export const getActivity = (type) => {
	try {
		const key = `aurevia_${type}`;
		return JSON.parse(localStorage.getItem(key) || '[]');
	} catch (error) {
		console.error('Failed to get activity from localStorage', error);
		return [];
	}
};
