export const mockNotifications = [
	{
		id: 'notif-1',
		userId: 'u_student_1',
		senderId: 'u_alumni_1',
		type: 'syncAccepted',
		title: 'Sync Accepted',
		message: 'Demo Alumni 1 accepted your sync request.',
		relatedId: 'u_alumni_1',
		isRead: false,
		createdAt: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
	},
	{
		id: 'notif-2',
		userId: 'u_alumni_1',
		senderId: 'u_student_1',
		type: 'syncRequest',
		title: 'Sync Request',
		message: 'Demo Student 1 wants to sync with you.',
		relatedId: 'u_student_1',
		isRead: false,
		createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
	},
];
export default mockNotifications;
