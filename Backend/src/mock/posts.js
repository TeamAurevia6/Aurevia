export const mockPosts = [
	{
		id: '1',
		userId: 'u_alumni_1',
		content: 'Just wrapped up our annual alumni networking session! Incredible connecting with students passionate about tech. 🎓',
		likes: ['u_student_1', '2'],
		visibility: 'public',
		isPinned: false,
		isScheduled: false,
		createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
	},
	{
		id: '2',
		userId: '2',
		content: 'Looking for a mentor in Machine Learning. Anyone from the alumni network willing to guide me?',
		likes: ['u_alumni_1'],
		visibility: 'public',
		isPinned: false,
		isScheduled: false,
		createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString()
	},
	{
		id: '3',
		userId: 'u_student_1',
		content: "Excited to attend the upcoming Alumni Career Fair! Anyone else joining? Let's connect there. 🙌",
		likes: ['2'],
		visibility: 'public',
		isPinned: false,
		isScheduled: false,
		createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString()
	}
];
export default mockPosts;
