const now = Date.now();
const HOUR = 3600000;
const DAY = 86400000;

export const notifications = [
	{
		id: 'notif_001',
		userId: 'u_student_1',
		type: 'syncRequest', // Maps to sync_request for compatibility
		title: 'Sync Request',
		message: 'sent you a sync request',
		relatedId: 'req_001',
		isRead: false,
		createdAt: new Date(now - 0.5 * HOUR).toISOString(),
		senderId: '103' // David Chen
	},
	{
		id: 'notif_002',
		userId: 'u_student_1',
		type: 'postLike', // Maps to post_like for compatibility
		title: 'Post Like',
		message: 'liked your post',
		relatedId: '1', // Post 1
		isRead: false,
		createdAt: new Date(now - 1.5 * HOUR).toISOString(),
		senderId: '101' // Sarah Jenkins
	},
	{
		id: 'notif_003',
		userId: 'u_student_1',
		type: 'postComment', // Maps to comment for compatibility
		title: 'Post Comment',
		message: 'commented on your post',
		relatedId: '1',
		isRead: false,
		createdAt: new Date(now - 3 * HOUR).toISOString(),
		senderId: '102', // Elena Rodriguez
		commentPreview: 'This opportunity looks amazing! Would love to connect and discuss further.'
	},
	{
		id: 'notif_004',
		userId: 'u_student_1',
		type: 'tagged', // Maps to mention / tagged for compatibility
		title: 'Mention',
		message: 'mentioned you in a comment',
		relatedId: '1',
		isRead: true,
		createdAt: new Date(now - 5 * HOUR).toISOString(),
		senderId: '201', // John Smith
		commentPreview: '@you should definitely check out this framework, it\'s incredible for productivity.'
	},
	{
		id: 'notif_005',
		userId: 'u_student_1',
		type: 'syncRequest',
		title: 'Sync Request',
		message: 'sent you a sync request',
		relatedId: 'req_002',
		isRead: false,
		createdAt: new Date(now - 1.2 * DAY).toISOString(),
		senderId: '105' // Aisha Khan
	},
	{
		id: 'notif_006',
		userId: 'u_student_1',
		type: 'postComment',
		title: 'Reply',
		message: 'replied to your comment',
		relatedId: '1',
		isRead: true,
		createdAt: new Date(now - 1.5 * DAY).toISOString(),
		senderId: '104', // Marcus Thorne
		commentPreview: 'Great point! I agree with your perspective on this approach.'
	},
	{
		id: 'notif_007',
		userId: 'u_student_1',
		type: 'eventApproved', // Maps to event_alert for compatibility
		title: 'Event Approved',
		message: 'New event: "AI & ML Workshop 2026" is happening soon',
		relatedId: 'evt-3',
		isRead: false,
		createdAt: new Date(now - 1.8 * DAY).toISOString(),
		senderId: '107' // Tom Wilson
	},
	{
		id: 'notif_008',
		userId: 'u_student_1',
		type: 'tagged',
		title: 'Post Tagged',
		message: 'tagged you in a post',
		relatedId: '1',
		isRead: true,
		createdAt: new Date(now - 2.3 * DAY).toISOString(),
		senderId: '202' // Priya Sharma
	},
	{
		id: 'notif_009',
		userId: 'u_student_1',
		type: 'postComment',
		title: 'Comment',
		message: 'commented on your post',
		relatedId: '1',
		isRead: true,
		createdAt: new Date(now - 2.7 * DAY).toISOString(),
		senderId: '108', // Lisa Wang
		commentPreview: 'This is incredibly insightful, thanks for sharing this resource!'
	},
	{
		id: 'notif_010',
		userId: 'u_student_1',
		type: 'eventReminder', // Maps to event_reminder
		title: 'Event Reminder',
		message: 'Reminder: "Cloud Computing Seminar" starts in 1 hour',
		relatedId: 'evt-1',
		isRead: true,
		createdAt: new Date(now - 3.1 * DAY).toISOString(),
		senderId: '109' // Kevin Park
	}
];
