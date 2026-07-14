import api from './api';

export const adminUserService = {
	async getUsers(params = {}) {
		const searchParams = new URLSearchParams();
		if (params.search) searchParams.append('search', params.search);
		if (params.role) searchParams.append('role', params.role);
		if (params.batch) searchParams.append('batch', params.batch);
		if (params.page) searchParams.append('page', params.page);
		if (params.limit) searchParams.append('limit', params.limit);

		const queryString = searchParams.toString();
		const res = await api.get(`/admin/active-users${queryString ? `?${queryString}` : ''}`);
		
		// Map backend 'id' and 'userId' fields for compatibility
		if (res.data?.users) {
			const mappedUsers = res.data.users.map(u => ({
				...u,
				id: u.userId || u.id,
				isBanned: u.status === 'banned',
				isDeleted: u.status === 'deleted',
			}));
			return {
				users: mappedUsers,
				hasMore: res.data.hasMore || false,
				total: res.data.total || 0,
			};
		}
		return { users: [], hasMore: false, total: 0 };
	},

	async issueWarning(userId) {
		const res = await api.patch(`/admin/users/${userId}/warning`);
		return res.data;
	},

	async suspendUser(userId, days) {
		const res = await api.patch(`/admin/users/${userId}/suspend`, { days });
		return res.data;
	},

	async blockUser(userId, days) {
		const res = await api.patch(`/admin/users/${userId}/block`, { days });
		return res.data;
	},

	async banUser(userId) {
		const res = await api.patch(`/admin/users/${userId}/ban`);
		return res.data;
	},

	async unbanUser(userId) {
		const res = await api.patch(`/admin/users/${userId}/unban`);
		return res.data;
	},

	async deleteUser(userId) {
		const res = await api.delete(`/admin/users/${userId}`);
		return res.data;
	},
};