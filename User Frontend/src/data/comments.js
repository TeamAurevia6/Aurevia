export const comments = [
	// Comments for Post 1
	{
		id: 'c1',
		postId: '1',
		userId: 'u3', // Priya Nair
		text: 'This was such an amazing session! Learned so much from the alumni panel.',
		likes: ['u1', 'u5', '101'],
		replies: [
			{
				id: 'r1',
				userId: 'u2', // Rahul Sharma
				text: '@Priya Nair Totally agree! The Q&A section was the highlight for me.',
				likes: ['u3', '102'],
				createdAt: '45m ago'
			}
		],
		createdAt: '1h ago',
		isPinned: true
	},
	{
		id: 'c2',
		postId: '1',
		userId: 'u5', // Deepa Krishnan
		text: 'Connecting with passionate students is what keeps me motivated. Great job organizing this!',
		likes: ['u1', 'u3'],
		replies: [],
		createdAt: '50m ago',
		isPinned: false
	},
	{
		id: 'c3',
		postId: '1',
		userId: 'u4', // Karthik Menon
		text: 'When is the next one? Would love to attend!',
		likes: ['u2'],
		replies: [],
		createdAt: '30m ago',
		isPinned: false
	},

	// Comments for Post 2
	{
		id: 'c4',
		postId: '2',
		userId: 'u1', // Aisha Patel
		text: 'Happy to mentor you! DM me with your areas of interest in ML.',
		likes: ['u2', 'u5', '201'],
		replies: [
			{
				id: 'r2',
				userId: 'u2',
				text: '@Aisha Patel Thank you so much! Sending you a message right away! 🙏',
				likes: ['u1'],
				createdAt: '2h ago'
			}
		],
		createdAt: '3h ago',
		isPinned: true
	},
	{
		id: 'c5',
		postId: '2',
		userId: 'u5',
		text: 'Also check out the ML study group on campus — they meet every Tuesday.',
		likes: ['u2'],
		replies: [],
		createdAt: '2h ago',
		isPinned: false
	},

	// Comments for Post 3
	{
		id: 'c6',
		postId: '3',
		userId: 'u6', // Arjun Reddy
		text: 'Registered! Looking forward to the career guidance session.',
		likes: ['u3'],
		replies: [],
		createdAt: '5h ago',
		isPinned: false
	},

	// Comments for Post 4
	{
		id: 'act_c2',
		postId: '4',
		userId: 'u_alumni_1', // Dr. Sarah Chen
		text: 'Make sure to drop by the DeepMind booth! We have some exciting roles open.',
		likes: ['u_student_1', 'u5'],
		replies: [],
		createdAt: '2h ago',
		isPinned: false
	}
];
export const commentsByPost = comments.reduce((acc, comment) => {
	if (!acc[comment.postId]) acc[comment.postId] = [];
	acc[comment.postId].push(comment);
	return acc;
}, {});
