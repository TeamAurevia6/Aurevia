import { mockAdminSettings } from '../mock/mockAdminSettings';

const STORAGE_KEY = 'aurevia_admin_settings';
const MAINTENANCE_COOKIE = 'aurevia_maintenance_mode';

const getCookie = (name) => {
	const value = `; ${document.cookie}`;
	const parts = value.split(`; ${name}=`);
	if (parts.length === 2) return decodeURIComponent(parts.pop().split(';').shift());
	return null;
};

const setCookie = (name, value) => {
	document.cookie = `${name}=${encodeURIComponent(JSON.stringify(value))}; path=/; max-age=31536000`;
};

const getLocalSettings = () => {
	const local = localStorage.getItem(STORAGE_KEY);
	let settings = local ? JSON.parse(local) : { currentPassword: mockAdminSettings.currentPassword };
	
	// Synchronize maintenance mode with shared cookie
	const maintenanceCookie = getCookie(MAINTENANCE_COOKIE);
	settings.maintenanceMode = maintenanceCookie ? JSON.parse(maintenanceCookie) : false;
	
	return settings;
};

const saveLocalSettings = (settings) => {
	localStorage.setItem(STORAGE_KEY, JSON.stringify({ currentPassword: settings.currentPassword }));
	setCookie(MAINTENANCE_COOKIE, settings.maintenanceMode);
	// Dispatch a local storage event to trigger immediate reaction in the current window
	window.dispatchEvent(new Event('aurevia_settings_change'));
};

export const adminSettingsService = {
	async getSettings() {
		// Simulate network latency (200ms)
		await new Promise((resolve) => setTimeout(resolve, 200));
		return getLocalSettings();
	},

	async changePassword(newPassword) {
		// Simulate network latency (300ms)
		await new Promise((resolve) => setTimeout(resolve, 300));
		const settings = getLocalSettings();
		settings.currentPassword = newPassword;
		saveLocalSettings(settings);
		return { success: true };
	},

	async setMaintenanceMode(enabled) {
		// Simulate network latency (200ms)
		await new Promise((resolve) => setTimeout(resolve, 200));
		const settings = getLocalSettings();
		settings.maintenanceMode = enabled;
		saveLocalSettings(settings);
		return { success: true };
	},
};
