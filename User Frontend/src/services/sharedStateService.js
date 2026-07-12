/**
 * Shared State Service
 * Simple helper to save/get activities like posts and tags in sessionStorage (no localStorage).
 */

import { toast } from 'sonner';

export const saveActivity = (type, data) => {
	if (sessionStorage.getItem('demoMode')) {
		toast.error('You are in Demo Mode. Changes are disabled.');
	}
	try {
		const key = `aurevia_${type}`;
		const existing = JSON.parse(sessionStorage.getItem(key) || '[]');
		existing.unshift(data);
		sessionStorage.setItem(key, JSON.stringify(existing));
	} catch (error) {
		console.error('Failed to save activity to sessionStorage', error);
	}
};

export const getActivity = (type) => {
	try {
		const key = `aurevia_${type}`;
		return JSON.parse(sessionStorage.getItem(key) || '[]');
	} catch (error) {
		console.error('Failed to get activity from sessionStorage', error);
		return [];
	}
};
