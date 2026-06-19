const now = Date.now();
const HOUR = 3600000;
const DAY = 86400000;

export const mockAdminNotifications = [
	{
		id: 'an_001',
		type: 'eventApproval',
		isRead: false,
		createdAt: new Date(now - 15 * 60000).toISOString(), // 15 mins ago
		sender: {
			id: 'u_alumni_1',
			name: 'Dr. Sarah Chen',
			avatar: 'https://i.pravatar.cc/150?u=sarah',
			role: 'alumni'
		},
		targetUser: null,
		targetPost: null,
		targetComment: null,
		reason: 'New event submission requiring approval',
		preview: 'AI Research & Career Panel 2026',
		eventData: {
			id: 'evt-999',
			title: 'AI Research & Career Panel 2026',
			creatorName: 'Dr. Sarah Chen',
			creatorId: 'u_alumni_1',
			date: new Date(now + 5 * DAY).toISOString().split('T')[0],
			time: '4:00 PM – 6:00 PM',
			bannerImage: 'https://images.unsplash.com/photo-1591453089816-0fbb971b454c?w=600&h=300&fit=crop',
			about: 'Join our panel of experts to discuss future careers in Artificial Intelligence and Machine Learning research.',
			mode: 'Online',
			meetingLink: 'https://meet.google.com/abc-defg-hij',
			capacity: 150
		}
	},
	{
		id: 'an_002',
		type: 'postReport',
		isRead: false,
		createdAt: new Date(now - 2 * HOUR).toISOString(), // 2 hours ago
		sender: {
			id: '202',
			name: 'Priya Sharma',
			avatar: 'https://i.pravatar.cc/150?u=202',
			role: 'student'
		},
		targetUser: {
			id: '207',
			name: 'Arjun Mehta',
			avatar: 'https://i.pravatar.cc/150?u=207',
			role: 'student'
		},
		targetPost: {
			id: 'post_report_1',
			content: 'This post is selling exam cheat sheets! DM me to buy final year answers for 500 INR, quick transaction. 💰📝',
			images: [],
			commentsCount: 2,
			createdAt: new Date(now - 4 * HOUR).toISOString()
		},
		targetComment: null,
		reason: 'Academic Dishonesty & Commercial Spam',
		preview: 'Selling exam answers and cheat sheets in general feed.'
	},
	{
		id: 'an_003',
		type: 'profileReport',
		isRead: false,
		createdAt: new Date(now - 1.2 * DAY).toISOString(), // Yesterday
		sender: {
			id: '1',
			name: 'Sarah Jenkins',
			avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop',
			role: 'alumni'
		},
		targetUser: {
			id: '209',
			name: 'Karan Malhotra',
			avatar: 'https://i.pravatar.cc/150?u=209',
			role: 'student',
			email: 'karan@university.edu',
			department: 'Mechanical Engineering',
			batch: '2024-2026'
		},
		targetPost: null,
		targetComment: null,
		reason: 'Harassment & Unsolicited Spam DMs',
		preview: 'Sending harassing direct messages repeatedly to alumni users.'
	},
	{
		id: 'an_004',
		type: 'commentReport',
		isRead: true,
		createdAt: new Date(now - 2.5 * DAY).toISOString(), // 2 days ago
		sender: {
			id: '102',
			name: 'Elena Rodriguez',
			avatar: 'https://i.pravatar.cc/150?u=102',
			role: 'alumni'
		},
		targetUser: {
			id: '2',
			name: 'John Student',
			avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&h=150&fit=crop',
			role: 'student'
		},
		targetPost: {
			id: '1',
			content: 'Just wrapped up our annual alumni networking session! Incredible connecting with students passionate about tech. 🎓',
			user: {
				name: 'Dr. Sarah Chen'
			}
		},
		targetComment: {
			id: 'comment_report_1',
			content: 'This is complete garbage and a waste of time. The speakers were clueless and the event was organized horribly.',
			createdAt: '3 days ago'
		},
		reason: 'Abusive & Unprofessional Behavior',
		preview: 'Inappropriate language and personal attacks in public event comment section.'
	},
	{
		id: 'an_005',
		type: 'eventApproval',
		isRead: true,
		createdAt: new Date(now - 6 * DAY).toISOString(), // 6 days ago
		sender: {
			id: '101',
			name: 'Sarah Jenkins',
			avatar: 'https://i.pravatar.cc/150?u=101',
			role: 'alumni'
		},
		targetUser: null,
		targetPost: null,
		targetComment: null,
		reason: 'Event request approved',
		preview: 'Vite & React Ecosystem Workshop',
		eventData: {
			id: 'evt-998',
			title: 'Vite & React Ecosystem Workshop',
			creatorName: 'Sarah Jenkins',
			creatorId: '101',
			date: new Date(now - 2 * DAY).toISOString().split('T')[0],
			time: '2:00 PM – 4:00 PM',
			bannerImage: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=600&h=300&fit=crop',
			about: 'A deep dive into the modern React bundler and build tool stack.',
			mode: 'Offline',
			location: 'SKFGI Seminar Hall A',
			capacity: 100
		}
	}
];
