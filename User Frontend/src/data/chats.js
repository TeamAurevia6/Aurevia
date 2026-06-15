export const chats = [
	{
		id: 'c1',
		participants: ['u_student_1', 'u1'], // Alex Rivera and Aisha Patel
		messages: [
			{
				id: 'm1',
				senderId: 'u_student_1',
				text: 'Hi Aisha! I have an upcoming Google interview next week.',
				attachments: [],
				seen: true,
				createdAt: '2026-06-15T09:00:00.000Z'
			},
			{
				id: 'm2',
				senderId: 'u1',
				text: "That's exciting! Which role is it for?",
				attachments: [],
				seen: true,
				createdAt: '2026-06-15T09:02:00.000Z'
			},
			{
				id: 'm3',
				senderId: 'u_student_1',
				text: 'SWE L4, Frontend focused.',
				attachments: [],
				seen: true,
				createdAt: '2026-06-15T09:03:00.000Z'
			},
			{
				id: 'm4',
				senderId: 'u1',
				text: 'Let me know if you need any help with the interview prep!',
				attachments: [],
				seen: false,
				createdAt: '2026-06-15T09:05:00.000Z'
			}
		],
		lastMessage: 'Let me know if you need any help with the interview prep!',
		updatedAt: '2026-06-15T09:05:00.000Z'
	},
	{
		id: 'c2',
		participants: ['u_student_1', 'u2'], // Alex Rivera and Rahul Sharma
		messages: [
			{
				id: 'm5',
				senderId: 'u2',
				text: 'Hey Alex, do you have the link to the ML study resources?',
				attachments: [],
				seen: true,
				createdAt: '2026-06-15T08:00:00.000Z'
			},
			{
				id: 'm6',
				senderId: 'u_student_1',
				text: 'Yes! Here it is.',
				attachments: [{ name: 'ml_handbook.pdf', type: 'application/pdf', url: '#' }],
				seen: true,
				createdAt: '2026-06-15T08:02:00.000Z'
			},
			{
				id: 'm7',
				senderId: 'u2',
				text: 'Thanks for the referral link, really appreciate it.',
				attachments: [],
				seen: true,
				createdAt: '2026-06-15T08:15:00.000Z'
			}
		],
		lastMessage: 'Thanks for the referral link, really appreciate it.',
		updatedAt: '2026-06-15T08:15:00.000Z'
	},
	{
		id: 'c3',
		participants: ['u_student_1', 'u3'], // Alex Rivera and Priya Nair
		messages: [
			{
				id: 'm8',
				senderId: 'u3',
				text: 'The career fair is on March 15th, will you attend?',
				attachments: [],
				seen: false,
				createdAt: '2026-06-15T07:00:00.000Z'
			}
		],
		lastMessage: 'The career fair is on March 15th, will you attend?',
		updatedAt: '2026-06-15T07:00:00.000Z'
	},
	{
		id: 'c4',
		participants: ['u_student_1', 'u4'], // Alex Rivera and Karthik Menon
		messages: [
			{
				id: 'm9',
				senderId: 'u4',
				text: 'Great work on the hackathon project!',
				attachments: [],
				seen: true,
				createdAt: '2026-06-15T05:00:00.000Z'
			}
		],
		lastMessage: 'Great work on the hackathon project!',
		updatedAt: '2026-06-15T05:00:00.000Z'
	}
];
export const chatMessages = chats.reduce((acc, chat) => {
	acc[chat.id] = chat.messages;
	return acc;
}, {});
