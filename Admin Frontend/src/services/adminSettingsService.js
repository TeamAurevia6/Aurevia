import api from './api';

export const adminSettingsService = {
	async getSettings() {
		const res = await api.get('/admin/settings');
		return {
			maintenanceMode: res.data.maintenanceMode === true,
		};
	},

	async changePassword(newPassword) {
		const res = await api.patch('/admin/settings/password', { newPassword });
		return res.data;
	},

	async setMaintenanceMode(enabled) {
		const res = await api.patch('/admin/settings/maintenance', { enabled });
		return res.data;
	},
};
