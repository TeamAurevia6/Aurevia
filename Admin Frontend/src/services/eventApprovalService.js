import api from './api';

export const eventApprovalService = {
	async getEvents() {
		const res = await api.get('/admin/events');
		return res.data.map(e => ({
			...e,
			id: e._id || e.id,
			name: e.title,
			maxCapacity: e.capacity,
			registeredCount: e.registeredUsers?.length || 0,
		}));
	},

	async getPendingEvents() {
		const res = await api.get('/admin/events/pending');
		return res.data.map(e => ({
			...e,
			id: e._id || e.id,
			name: e.title,
			maxCapacity: e.capacity,
			registeredCount: e.registeredUsers?.length || 0,
		}));
	},

	async getEventById(id) {
		// Public event details route is mounted on /api/events/:id
		const res = await api.get(`/events/${id}`);
		const e = res.data;
		return {
			...e,
			id: e._id || e.id,
			name: e.title,
			maxCapacity: e.capacity,
			registeredCount: e.registeredUsers?.length || 0,
		};
	},

	async approveEvent(id) {
		const res = await api.patch(`/admin/events/${id}/approve`);
		return res.data;
	},

	async rejectEvent(id, reason) {
		const res = await api.patch(`/admin/events/${id}/reject`, { reason });
		return res.data;
	}
};
