/**
 * Role Change Service (Frontend-only mock implementation)
 * Isolates data access so it can be replaced with HTTP API calls in the future:
 * - GET /api/admin/users/outgoing-batches
 * - GET /api/admin/users/outgoing-batches/:batch/departments
 * - PATCH /api/admin/users/convert-role
 */
export const roleChangeService = {
	/**
	 * Scans all student users and returns outgoing batches of the current year.
	 * Detects 2-year, 3-year, and 4-year courses dynamically.
	 */
	async getOutgoingBatches(users) {
		// Simulate network delay
		await new Promise((resolve) => setTimeout(resolve, 300));

		const currentYear = new Date().getFullYear(); // 2026 in our local environment
		const students = users.filter(
			(u) => u.role?.toLowerCase() === 'student' && !u.isDeleted && !u.isBanned
		);

		const batchesMap = {};

		students.forEach((student) => {
			const batch = student.batch;
			if (!batch) return;

			// Match format YYYY-YYYY (e.g. 2022-2026)
			const match = batch.match(/^(\d{4})-(\d{4})$/);
			if (!match) return;

			const startYear = parseInt(match[1]);
			const endYear = parseInt(match[2]);

			// Check if batch ends in the current year
			if (endYear === currentYear) {
				const duration = endYear - startYear;
				// Filter for 2, 3, and 4 Year courses
				if (duration === 2 || duration === 3 || duration === 4) {
					if (!batchesMap[batch]) {
						batchesMap[batch] = {
							batchName: batch,
							courseDuration: `${duration} Year Course`,
							studentsCount: 0,
							departments: new Set(),
						};
					}
					batchesMap[batch].studentsCount++;
					if (student.department) {
						batchesMap[batch].departments.add(student.department);
					}
				}
			}
		});

		return Object.values(batchesMap).map((b) => ({
			batchName: b.batchName,
			courseDuration: b.courseDuration,
			studentCount: b.studentsCount,
			departmentCount: b.departments.size || 1,
		}));
	},

	/**
	 * Fetches departments for a specific outgoing batch and counts eligible student users.
	 */
	async getDepartments(users, batchName) {
		// Simulate network delay
		await new Promise((resolve) => setTimeout(resolve, 200));

		const students = users.filter(
			(u) =>
				u.role?.toLowerCase() === 'student' &&
				u.batch === batchName &&
				!u.isDeleted &&
				!u.isBanned
		);

		const deptsMap = {};

		students.forEach((student) => {
			const dept = student.department || 'General';
			if (!deptsMap[dept]) {
				deptsMap[dept] = {
					departmentName: dept,
					studentCount: 0,
				};
			}
			deptsMap[dept].studentCount++;
		});

		return Object.values(deptsMap);
	},

	/**
	 * Simulates role conversion on the list of users and returns the updated user list.
	 * Updates Student -> Alumni.
	 */
	async convertDepartment(users, batchName, departmentName) {
		// Simulate network delay
		await new Promise((resolve) => setTimeout(resolve, 500));

		return users.map((u) => {
			const matchesBatch = u.batch === batchName;
			const matchesDept = (u.department || 'General') === departmentName;
			const isStudent = u.role?.toLowerCase() === 'student';

			if (matchesBatch && matchesDept && isStudent) {
				return {
					...u,
					role: 'alumni', // Convert student to alumni
				};
			}
			return u;
		});
	},
};
