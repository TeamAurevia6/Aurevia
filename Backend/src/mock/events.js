export const mockEvents = [
	{
		id: 'evt-1',
		creatorId: 'u_alumni_1',
		creatorName: 'Demo Alumni 1',
		title: 'AI',
		bannerImage: 'https://images.pexels.com/photos/8566472/pexels-photo-8566472.jpeg',
		about: 'A comprehensive panel discussion on how AI is shaping the future of product management. Learn about the skills required to stay ahead, PRD writing with LLMs, and metrics-driven decision making.',
		date: '2026-06-14',
		time: '07:00 PM – 9:45 PM',
		mode: 'Online',
		location: 'Online',
		capacity: 100,
		registeredUsers: ['u_student_1', '2'],
		hosts: [
			{
				id: 'u_alumni_1',
				name: 'Demo Alumni 1',
				role: 'Director of Product at Google',
				avatar: null
			}
		],
		speakers: [
			{
				id: 'sp-1',
				name: 'User 1',
				role: 'Senior PM at Amazon',
				avatar: null
			}
		],
		status: 'approved',
		meetingLink: 'https://meet.google.com/abc-defg-hij',
		isPosted: true,
		isLive: false,
		agenda: [
			{ time: '04:00 PM', description: 'Welcome & introductions' },
			{ time: '04:10 PM', description: 'AI PM Career Path overview' },
			{ time: '04:40 PM', description: 'Q&A session with audience' },
			{ time: '05:20 PM', description: 'Closing remarks' }
		],
		createdAt: new Date().toISOString()
	},
	{
		id: 'evt-2',
		creatorId: 'u_alumni_1',
		creatorName: 'Demo Alumni 1',
		title: 'ML',
		bannerImage: 'https://images.pexels.com/photos/8566472/pexels-photo-8566472.jpeg',
		about: 'A comprehensive panel discussion on how ML is shaping the future of product management. Learn about the skills required to stay ahead, PRD writing with LLMs, and metrics-driven decision making.',
		date: '2026-07-14',
		time: '07:00 PM – 9:45 PM',
		mode: 'Online',
		location: 'Online',
		capacity: 100,
		registeredUsers: ['u_student_1', '2'],
		hosts: [
			{
				id: 'u_alumni_1',
				name: 'Demo Alumni 1',
				role: 'Director of Product at Google',
				avatar: null
			}
		],
		speakers: [
			{
				id: 'sp-1',
				name: 'User 1',
				role: 'Senior PM at Amazon',
				avatar: null
			}
		],
		status: 'approved',
		meetingLink: 'https://meet.google.com/abc-defg-hij',
		isPosted: true,
		isLive: false,
		agenda: [
			{ time: '07:00 PM', description: 'Welcome & introductions' },
			{ time: '08:10 PM', description: 'AI PM Career Path overview' },
			{ time: '09:40 PM', description: 'Q&A session with audience' },
			{ time: '09:45 PM', description: 'Closing remarks' }
		],
		createdAt: new Date().toISOString()
	}
];
export default mockEvents;
