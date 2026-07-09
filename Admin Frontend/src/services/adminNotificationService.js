import api from './api';

export const adminNotificationService = {
	async getNotifications() {
		const res = await api.get('/admin/notifications');
		return res.data.map((n) => ({
			...n,
			id: n._id || n.id,
		}));
	},

	async markRead(id) {
		const res = await api.patch(`/admin/notifications/${id}/read`);
		return res.data;
	},

	async markAllRead() {
		const res = await api.patch('/admin/notifications/read-all');
		return res.data;
	},

	async clearAll() {
		const res = await api.delete('/admin/notifications/clear-all');
		return res.data;
	},

	async markActionTaken(id) {
		const res = await api.patch(`/admin/notifications/${id}/action-taken`);
		return res.data;
	},

	async markActionTakenForUser(userId) {
		const list = await this.getNotifications();
		const targets = list.filter(
			(n) =>
				n.targetUser?.id?.toString() === userId.toString() &&
				!n.actionTaken,
		);
		for (const n of targets) {
			await this.markActionTaken(n.id);
		}
		return { success: true };
	},

	deletePostSync(postId) {},
	deleteCommentSync(commentId) {},
};
