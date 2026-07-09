import api from './api';

export const roleChangeService = {
	/**
	 * Fetches outgoing batches of the current year from the backend database.
	 */
	async getOutgoingBatches() {
		const res = await api.get('/admin/users/outgoing-batches');
		return res.data;
	},

	/**
	 * Fetches departments and student counts for a specific outgoing batch from the backend.
	 */
	async getDepartments(users, batchName) {
		const res = await api.get(`/admin/users/outgoing-batches/${batchName}/departments`);
		return res.data;
	},

	/**
	 * Executes student-to-alumni conversion for a specific department/batch.
	 */
	async convertDepartment(users, batchName, departmentName) {
		const res = await api.patch('/admin/users/convert-role', {
			batch: batchName,
			department: departmentName,
		});
		return res.data;
	},
};
