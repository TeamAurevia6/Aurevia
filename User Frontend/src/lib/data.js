import {
	Users,
	MessageSquare,
	BookUser,
	CalendarDays,
	Compass,
	ShieldCheck
} from 'lucide-react';

export const FEATURES = [
	{
		icon: Users,
		title: 'Mentorship Matching',
		description: 'Smart algorithm pairs students with alumni based on career interests, skills, and academic background for meaningful mentorship.',
		wide: true,
	},
	{
		icon: MessageSquare,
		title: 'Real-time Chat',
		description: 'Instant messaging with video and voice call support for seamless mentor-mentee communication.',
		wide: false,
	},
	{
		icon: BookUser,
		title: 'Alumni Directory',
		description: 'Searchable database of verified alumni profiles filtered by industry, location, and expertise.',
		wide: false,
	},
	{
		icon: CalendarDays,
		title: 'Events & Webinars',
		description: 'Discover and register for institution-hosted career fairs, networking sessions, panel discussions, and skill-building webinars.',
		wide: true,
	},
	{
		icon: Compass,
		title: 'Knowledge Sharing Sessions',
		description: 'Attend expert talks, interactive webinars, and panel discussions where alumni share industry experiences, emerging trends, career insights, and practical advice to help students stay informed and prepared for the evolving professional landscape.',
		wide: true,
	},
	{
		icon: ShieldCheck,
		title: 'Admin Moderation',
		description: 'Robust tools for institutions to manage users, moderate content, and ensure platform integrity.',
		wide: false,
	},
];

const MOCK_PROFILES = [
	{
		id: 'u1',
		name: 'Aisha Patel',
		avatar: null,
		designation: 'Software Engineer at Google',
		role: 'Alumni',
		skills: ['React', 'Node.js', 'MongoDB'],
		mutualConnections: 5,
	},
	{
		id: 'u2',
		name: 'Rahul Sharma',
		avatar: null,
		designation: 'ML Research Intern at IIT',
		role: 'Student',
		skills: ['Python', 'Data Science'],
		mutualConnections: 3,
	},
	{
		id: 'u3',
		name: 'Priya Nair',
		avatar: null,
		designation: 'Product Manager at Flipkart',
		role: 'Alumni',
		skills: ['UI/UX', 'React'],
		mutualConnections: 8,
	},
	{
		id: 'u4',
		name: 'Karthik Menon',
		avatar: null,
		designation: 'Robotics Engineer at ISRO',
		role: 'Alumni',
		skills: ['Java', 'DevOps'],
		mutualConnections: 2,
	},
	{
		id: 'u5',
		name: 'Deepa Krishnan',
		avatar: null,
		designation: 'Data Scientist at Amazon',
		role: 'Alumni',
		skills: ['Python', 'Data Science', 'Java'],
		mutualConnections: 6,
	},
	{
		id: 'u6',
		name: 'Arjun Reddy',
		avatar: null,
		designation: 'MBA Student | Finance',
		role: 'Student',
		skills: ['UI/UX'],
		mutualConnections: 1,
	},
	{
		id: 'u7',
		name: 'Sneha Kapoor',
		avatar: null,
		designation: 'UX Designer at Adobe',
		role: 'Alumni',
		skills: ['UI/UX', 'React'],
		mutualConnections: 4,
	},
	{
		id: 'u8',
		name: 'Vivek Joshi',
		avatar: null,
		designation: '2nd Year MBA | Strategy',
		role: 'Student',
		skills: ['Data Science'],
		mutualConnections: 0,
	},
	{
		id: 'u9',
		name: 'Meera Iyer',
		avatar: null,
		designation: 'Full-Stack Dev at Zomato',
		role: 'Alumni',
		skills: ['React', 'Node.js'],
		mutualConnections: 7,
	},
	{
		id: 'u10',
		name: 'Nikhil Bose',
		avatar: null,
		designation: 'Mechanical Eng | EV Enthusiast',
		role: 'Student',
		skills: ['Java', 'DevOps'],
		mutualConnections: 2,
	},
	{
		id: 'u11',
		name: 'Tanvi Shah',
		avatar: null,
		designation: 'Marketing Lead at Swiggy',
		role: 'Alumni',
		skills: ['UI/UX', 'Python'],
		mutualConnections: 3,
	},
	{
		id: 'u12',
		name: 'Rohit Kumar',
		avatar: null,
		designation: 'DevOps Engineer at Infosys',
		role: 'Alumni',
		skills: ['DevOps', 'Node.js'],
		mutualConnections: 5,
	},
	{
		id: 'u13',
		name: 'Anjali Singh',
		avatar: null,
		designation: 'Frontend Dev at Razorpay',
		role: 'Alumni',
		skills: ['React', 'UI/UX'],
		mutualConnections: 9,
	},
	{
		id: 'u14',
		name: 'Suresh Iyer',
		avatar: null,
		designation: 'CS Final Year | Web Dev',
		role: 'Student',
		skills: ['React', 'Node.js', 'MongoDB'],
		mutualConnections: 1,
	},
	{
		id: 'u15',
		name: 'Kavita Reddy',
		avatar: null,
		designation: 'Java Dev at TCS',
		role: 'Alumni',
		skills: ['Java', 'Python'],
		mutualConnections: 4,
	},
	{
		id: 'u16',
		name: 'Manish Gupta',
		avatar: null,
		designation: 'Cloud Architect at AWS',
		role: 'Alumni',
		skills: ['DevOps', 'Java'],
		mutualConnections: 6,
	},
	{
		id: 'u17',
		name: 'Pooja Verma',
		avatar: null,
		designation: 'Data Analyst at Deloitte',
		role: 'Alumni',
		skills: ['Data Science', 'Python'],
		mutualConnections: 3,
	},
	{
		id: 'u18',
		name: 'Akash Mishra',
		avatar: null,
		designation: '2nd Year CSE | Competitive Coder',
		role: 'Student',
		skills: ['Java', 'Python'],
		mutualConnections: 0,
	},
	{
		id: 'u19',
		name: 'Divya Menon',
		avatar: null,
		designation: 'Node.js Dev at Freshworks',
		role: 'Alumni',
		skills: ['Node.js', 'React'],
		mutualConnections: 5,
	},
	{
		id: 'u20',
		name: 'Sanjay Pillai',
		avatar: null,
		designation: 'UX Lead at Myntra',
		role: 'Alumni',
		skills: ['UI/UX', 'React', 'Node.js'],
		mutualConnections: 7,
	},
];

const PAGE_SIZE = 15;

/**
 * Returns paginated, filtered mock profiles.
 */
// export function searchUsers({
// 	query = '',
// 	role = 'All',
// 	skills = [],
// 	page = 1,
// } = {}) {
// 	return new Promise((resolve) => {
// 		setTimeout(() => {
// 			const q = query.toLowerCase().trim();
// 			let filtered = MOCK_PROFILES.filter((p) => {
// 				const matchQuery =
// 					!q ||
// 					p.name.toLowerCase().includes(q) ||
// 					p.designation.toLowerCase().includes(q) ||
// 					p.skills.some((s) => s.toLowerCase().includes(q));
// 				const matchRole = role === 'All' || p.role === role;
// 				const matchSkills =
// 					skills.length === 0 ||
// 					skills.some((s) => p.skills.includes(s));
// 				return matchQuery && matchRole && matchSkills;
// 			});

// 			const total = filtered.length;
// 			const start = (page - 1) * PAGE_SIZE;
// 			const profiles = filtered.slice(start, start + PAGE_SIZE);
// 			resolve({ profiles, total });
// 		}, 400);
// 	});
// }

/**
 * Returns suggested profiles (first 15 mock profiles).
 */
// export function fetchSuggestedProfiles() {
// 	return new Promise((resolve) => {
// 		setTimeout(() => resolve(MOCK_PROFILES), 400);
// 	});
// }

// ── Existing mock data ────────────────────────────────────────────
const MOCKS = {
	'/posts': [
		{
			id: 1,
			userId: 'u1',
			user: {
				name: 'Aisha Patel',
				bio: "Software Engineer @ Google | Alumni '20",
				avatar: null,
				isFollowed: true,
			},
			content:
				'Just wrapped up our annual alumni networking session! Incredible connecting with students passionate about tech. 🎓',
			image: null,
			likes: 142,
			comments: 28,
			createdAt: '2h ago',
		},
		{
			id: 2,
			userId: 'u2',
			user: {
				name: 'Rahul Sharma',
				bio: 'Final Year CS Student | Aspiring ML Engineer',
				avatar: null,
				isFollowed: false,
			},
			content:
				'Looking for a mentor in Machine Learning. Anyone from the alumni network willing to guide me?',
			image: null,
			likes: 67,
			comments: 14,
			createdAt: '4h ago',
		},
		{
			id: 3,
			userId: 'u3',
			user: {
				name: 'Priya Nair',
				bio: "Product Manager @ Flipkart | Alumni '18",
				avatar: null,
				isFollowed: true,
			},
			content:
				'Hosting a virtual career guidance session this Friday at 5 PM. Register via the Events section!',
			image: null,
			likes: 203,
			comments: 45,
			createdAt: '6h ago',
		},
		{
			id: 4,
			// Owned by the demo student user — will be filtered from their feed
			userId: 'demo-1',
			user: {
				name: 'Demo Student',
				bio: 'Final Year CS | Alumni-Student Connect',
				avatar: null,
				isFollowed: false,
			},
			content:
				"Excited to attend the upcoming Alumni Career Fair! Anyone else joining? Let's connect there. 🙌",
			image: null,
			likes: 18,
			comments: 4,
			createdAt: '3h ago',
		},
		{
			id: 5,
			userId: 'u4',
			user: {
				name: 'Karthik Menon',
				bio: '3rd Year ECE | Robotics Club President',
				avatar: null,
				isFollowed: false,
			},
			content:
				'Our Robotics Club won first place at the Inter-University Hackathon! 🏆',
			image: null,
			likes: 312,
			comments: 89,
			createdAt: '1d ago',
		},
		{
			id: 6,
			userId: 'u5',
			user: {
				name: 'Deepa Krishnan',
				bio: "Data Scientist @ Amazon | Alumni '17",
				avatar: null,
				isFollowed: true,
			},
			content:
				'Pro tip: build projects, not just courses. Kaggle, open source, and personal datasets speak louder than certifications.',
			image: null,
			likes: 445,
			comments: 112,
			createdAt: '1d ago',
		},
		{
			id: 7,
			userId: 'u6',
			user: {
				name: 'Arjun Reddy',
				bio: 'MBA Student | Finance & Strategy',
				avatar: null,
				isFollowed: false,
			},
			content:
				'Would love to connect with alumni in investment banking or consulting. DM me!',
			image: null,
			likes: 55,
			comments: 9,
			createdAt: '2d ago',
		},
	],
	'/users/suggestions': [
		{
			id: 1,
			name: 'Sneha Kapoor',
			bio: "UX Designer @ Adobe | Alumni '21",
			avatar: null,
		},
		{
			id: 2,
			name: 'Vivek Joshi',
			bio: '2nd Year MBA | Strategy',
			avatar: null,
		},
		{
			id: 3,
			name: 'Meera Iyer',
			bio: "Full-Stack Dev @ Zomato | Alumni '19",
			avatar: null,
		},
		{
			id: 4,
			name: 'Nikhil Bose',
			bio: 'Final Year Mech | Passionate about EVs',
			avatar: null,
		},
		{
			id: 5,
			name: 'Tanvi Shah',
			bio: "Marketing Lead @ Swiggy | Alumni '22",
			avatar: null,
		},
	],
	'/events/upcoming': [
		{
			id: 1,
			name: 'Alumni Career Fair 2026',
			date: 'March 15, 2026',
			time: '10:00 AM - 4:00 PM',
			location: 'Main Auditorium',
			poster: null,
		},
		{
			id: 2,
			name: 'Startup Pitch Competition',
			date: 'March 22, 2026',
			time: '2:00 PM - 6:00 PM',
			location: 'Innovation Hub',
			poster: null,
		},
		{
			id: 3,
			name: 'Tech Talk: AI in Healthcare',
			date: 'March 28, 2026',
			time: '5:00 PM - 7:00 PM',
			location: 'Virtual (Zoom)',
			poster: null,
		},
		{
			id: 4,
			name: 'Annual Alumni Reunion',
			date: 'April 5, 2026',
			time: '6:00 PM onwards',
			location: 'College Grounds',
			poster: null,
		},
	],
};

// const api = {
// 	get(url) {
// 		// Dynamic suggestion routes
// 		if (
// 			url === '/suggestions/alumni' ||
// 			url.endsWith('/suggestions/alumni')
// 		) {
// 			return fetchAlumniSuggestions().then((data) => ({ data }));
// 		}
// 		if (
// 			url === '/suggestions/profiles' ||
// 			url.endsWith('/suggestions/profiles')
// 		) {
// 			return fetchProfileSuggestions().then((data) => ({ data }));
// 		}
// 		// Saved posts
// 		if (url === '/posts/saved' || url.endsWith('/posts/saved')) {
// 			return fetchSavedPosts().then((data) => ({ data }));
// 		}
// 		const key = Object.keys(MOCKS).find(
// 			(k) => url === k || url.endsWith(k),
// 		);
// 		if (key) return Promise.resolve({ data: MOCKS[key] });
// 		return fetch(`/api${url}`, {
// 			headers: {
// 				'Content-Type': 'application/json',
// 				Authorization: `Bearer ${localStorage.getItem('asc_token') || ''}`,
// 			},
// 		}).then(async (res) => {
// 			if (!res.ok) {
// 				const err = new Error(`HTTP ${res.status}`);
// 				err.response = {
// 					status: res.status,
// 					data: await res.json().catch(() => ({})),
// 				};
// 				throw err;
// 			}
// 			return { data: await res.json() };
// 		});
// 	},
// 	post(url, body) {
// 		if (
// 			url === '/connections/request' ||
// 			url.endsWith('/connections/request')
// 		) {
// 			return sendConnectionRequest(body).then((data) => ({ data }));
// 		}
// 		// Save post
// 		if (url === '/posts/save' || url.endsWith('/posts/save')) {
// 			return new Promise((resolve) =>
// 				setTimeout(
// 					() =>
// 						resolve({
// 							data: { success: true, postId: body?.postId },
// 						}),
// 					300,
// 				),
// 			);
// 		}
// 		return new Promise((resolve) =>
// 			setTimeout(() => resolve({ data: { success: true } }), 600),
// 		);
// 	},
// 	patch(url, body) {
// 		// Respond to connection (unsync / accept / reject)
// 		if (
// 			url === '/connections/respond' ||
// 			url.endsWith('/connections/respond')
// 		) {
// 			return respondToConnection(body).then((data) => ({ data }));
// 		}
// 		return new Promise((resolve) =>
// 			setTimeout(() => resolve({ data: { success: true } }), 400),
// 		);
// 	},
// 	delete(url, _config) {
// 		// Unsave post
// 		if (url === '/posts/unsave' || url.endsWith('/posts/unsave')) {
// 			return new Promise((resolve) =>
// 				setTimeout(() => resolve({ data: { success: true } }), 300),
// 			);
// 		}
// 		return new Promise((resolve) =>
// 			setTimeout(() => resolve({ data: { success: true } }), 400),
// 		);
// 	},
// };

// export default api;

// ── Profile mock ──────────────────────────────────────────────────
const MOCK_PROFILE = {
	id: '12345',
	name: 'John Doe',
	headline: 'Software Engineer | SKFGI Alumni',
	avatar: null,
	coverImage: null,
	bio: 'Full-stack developer passionate about building scalable web platforms.',
	followers: 120,
	following: 90,
	postsCount: 32,
	about: 'I am a passionate software engineer who graduated from SKFGI in 2020. I specialize in full-stack web development using the MERN stack and love contributing to open-source projects and mentoring junior developers.',
	experiences: [
		{
			role: 'Software Engineer',
			company: 'TechCorp',
			duration: '2022 – Present',
			description: 'Building scalable microservices and APIs.',
		},
		{
			role: 'Junior Developer',
			company: 'StartupXYZ',
			duration: '2020 – 2022',
			description: 'Developed React-based frontends and REST APIs.',
		},
	],
	skills: [
		'React',
		'Node.js',
		'MongoDB',
		'Express',
		'Problem Solving',
		'Team Leadership',
	],
	featuredItems: [
		{
			type: 'project',
			title: 'Alumni Connect Platform',
			description:
				'Full stack MERN project for institutional networking.',
			link: '#',
		},
		{
			type: 'article',
			title: 'Building Scalable APIs',
			description: 'A deep dive into Node.js and Express best practices.',
			link: '#',
		},
		{
			type: 'resume',
			title: 'My Resume',
			description: 'Download my latest professional resume.',
			link: '#',
		},
	],
	posts: [
		{
			id: 1,
			content:
				'Excited to share that I just completed my first open-source contribution! 🎉',
			likes: 48,
			comments: 12,
			createdAt: '2h ago',
		},
		{
			id: 2,
			content:
				'Just attended the Alumni-Student Connect networking event. Great to reconnect!',
			likes: 35,
			comments: 8,
			createdAt: '1d ago',
		},
	],
};

// export function fetchProfile(id) {
// 	return new Promise((resolve) =>
// 		setTimeout(
// 			() => resolve({ ...MOCK_PROFILE, id: id || MOCK_PROFILE.id }),
// 			600,
// 		),
// 	);
// }

// export function fetchFollowers() {
// 	return new Promise((resolve) => {
// 		setTimeout(
// 			() =>
// 				resolve([
// 					{
// 						id: 'f1',
// 						name: 'Aisha Patel',
// 						designation: 'Software Engineer at Google',
// 						role: 'Alumni',
// 					},
// 					{
// 						id: 'f2',
// 						name: 'Rahul Sharma',
// 						designation: 'ML Research Intern at IIT',
// 						role: 'Student',
// 					},
// 					{
// 						id: 'f3',
// 						name: 'Priya Nair',
// 						designation: 'Product Manager at Flipkart',
// 						role: 'Alumni',
// 					},
// 					{
// 						id: 'f4',
// 						name: 'Karthik Menon',
// 						designation: 'Robotics Engineer at ISRO',
// 						role: 'Alumni',
// 					},
// 					{
// 						id: 'f5',
// 						name: 'Deepa Krishnan',
// 						designation: 'Data Scientist at Amazon',
// 						role: 'Alumni',
// 					},
// 					{
// 						id: 'f6',
// 						name: 'Arjun Reddy',
// 						designation: 'MBA Student | Finance',
// 						role: 'Student',
// 					},
// 					{
// 						id: 'f7',
// 						name: 'Sneha Kapoor',
// 						designation: 'UX Designer at Adobe',
// 						role: 'Alumni',
// 					},
// 					{
// 						id: 'f8',
// 						name: 'Vivek Joshi',
// 						designation: '2nd Year MBA | Strategy',
// 						role: 'Student',
// 					},
// 				]),
// 			300,
// 		);
// 	});
// }

// ── Chat mocks ────────────────────────────────────────────────────
// const MOCK_CHATS = [
// 	{
// 		id: 'c1',
// 		userId: 'u1',
// 		name: 'Aisha Patel',
// 		designation: 'Software Engineer at Google',
// 		role: 'Alumni',
// 		lastMessage:
// 			'Let me know if you need any help with the interview prep!',
// 		timestamp: '2m ago',
// 		unread: 3,
// 		online: true,
// 	},
// 	{
// 		id: 'c2',
// 		userId: 'u2',
// 		name: 'Rahul Sharma',
// 		designation: 'ML Research Intern at IIT',
// 		role: 'Student',
// 		lastMessage: 'Thanks for the referral link, really appreciate it.',
// 		timestamp: '15m ago',
// 		unread: 0,
// 		online: false,
// 	},
// 	{
// 		id: 'c3',
// 		userId: 'u3',
// 		name: 'Priya Nair',
// 		designation: 'Product Manager at Flipkart',
// 		role: 'Alumni',
// 		lastMessage: 'The career fair is on March 15th, will you attend?',
// 		timestamp: '1h ago',
// 		unread: 1,
// 		online: true,
// 	},
// 	{
// 		id: 'c4',
// 		userId: 'u4',
// 		name: 'Karthik Menon',
// 		designation: 'Robotics Engineer at ISRO',
// 		role: 'Alumni',
// 		lastMessage: 'Great work on the hackathon project!',
// 		timestamp: '3h ago',
// 		unread: 0,
// 		online: false,
// 	},
// 	{
// 		id: 'c5',
// 		userId: 'u5',
// 		name: 'Deepa Krishnan',
// 		designation: 'Data Scientist at Amazon',
// 		role: 'Alumni',
// 		lastMessage: 'Have you tried Kaggle competitions yet?',
// 		timestamp: '1d ago',
// 		unread: 2,
// 		online: false,
// 	},
// 	{
// 		id: 'c6',
// 		userId: 'u6',
// 		name: 'Arjun Reddy',
// 		designation: 'MBA Student | Finance',
// 		role: 'Student',
// 		lastMessage: 'Could you share some resources for finance interviews?',
// 		timestamp: '2d ago',
// 		unread: 0,
// 		online: true,
// 	},
// 	{
// 		id: 'c7',
// 		userId: 'u7',
// 		name: 'Sneha Kapoor',
// 		designation: 'UX Designer at Adobe',
// 		role: 'Alumni',
// 		lastMessage: 'I reviewed your portfolio, here are my thoughts...',
// 		timestamp: '3d ago',
// 		unread: 0,
// 		online: false,
// 	},
// ];

const MOCK_MESSAGES = {
	c1: [
		{
			id: 'm1',
			senderId: 'me',
			text: 'Hi Aisha! I have an upcoming Google interview next week.',
			timestamp: '10:30 AM',
			type: 'text',
		},
		{
			id: 'm2',
			senderId: 'u1',
			text: "That's exciting! Which role is it for?",
			timestamp: '10:32 AM',
			type: 'text',
		},
		{
			id: 'm3',
			senderId: 'me',
			text: 'SWE L4, Frontend focused.',
			timestamp: '10:33 AM',
			type: 'text',
		},
		{
			id: 'm4',
			senderId: 'u1',
			text: 'Perfect. Focus on system design and React internals. Also brush up on algorithms — especially trees and graphs.',
			timestamp: '10:35 AM',
			type: 'text',
		},
		{
			id: 'm5',
			senderId: 'me',
			text: 'Thank you so much! Any specific resources you recommend?',
			timestamp: '10:36 AM',
			type: 'text',
			isSeen: true,
		},
		{
			id: 'm6',
			senderId: 'u1',
			text: 'Let me know if you need any help with the interview prep!',
			timestamp: '10:40 AM',
			type: 'text',
		},
	],
	c2: [
		{
			id: 'm1',
			senderId: 'u2',
			text: 'Hey! I saw you posted about the ML internship referral.',
			timestamp: '9:15 AM',
			type: 'text',
		},
		{
			id: 'm2',
			senderId: 'me',
			text: "Yes! Happy to refer if you're interested. Send me your resume.",
			timestamp: '9:20 AM',
			type: 'text',
			isSeen: true,
		},
		{
			id: 'm3',
			senderId: 'u2',
			text: 'Thanks for the referral link, really appreciate it.',
			timestamp: '9:45 AM',
			type: 'text',
		},
	],
	c3: [
		{
			id: 'm1',
			senderId: 'u3',
			text: 'Hi! Just wanted to reach out about the upcoming career fair.',
			timestamp: 'Yesterday 3:00 PM',
			type: 'text',
		},
		{
			id: 'm2',
			senderId: 'me',
			text: "Hi Priya! Yes, I'm planning to attend.",
			timestamp: 'Yesterday 3:15 PM',
			type: 'text',
			isSeen: false,
		},
		{
			id: 'm3',
			senderId: 'u3',
			text: 'The career fair is on March 15th, will you attend?',
			timestamp: 'Yesterday 4:00 PM',
			type: 'text',
		},
	],
	c4: [
		{
			id: 'm1',
			senderId: 'u4',
			text: 'Saw your team won the inter-university hackathon!',
			timestamp: '3h ago',
			type: 'text',
		},
		{
			id: 'm2',
			senderId: 'me',
			text: 'Yes! It was an amazing experience.',
			timestamp: '3h ago',
			type: 'text',
			isSeen: true,
		},
		{
			id: 'm3',
			senderId: 'u4',
			text: 'Great work on the hackathon project!',
			timestamp: '3h ago',
			type: 'text',
		},
	],
	c5: [
		{
			id: 'm1',
			senderId: 'u5',
			text: "I saw you're learning Data Science. How's it going?",
			timestamp: '1d ago',
			type: 'text',
		},
		{
			id: 'm2',
			senderId: 'me',
			text: 'Going well! Working through some Pandas exercises.',
			timestamp: '1d ago',
			type: 'text',
		},
		{
			id: 'm3',
			senderId: 'u5',
			text: 'Have you tried Kaggle competitions yet?',
			timestamp: '1d ago',
			type: 'text',
		},
	],
	c6: [],
	c7: [
		{
			id: 'm1',
			senderId: 'me',
			text: 'Hi Sneha! I updated my portfolio based on your feedback.',
			timestamp: '3d ago',
			type: 'text',
			isSeen: false,
		},
		{
			id: 'm2',
			senderId: 'u7',
			text: 'I reviewed your portfolio, here are my thoughts...',
			timestamp: '3d ago',
			type: 'text',
		},
	],
};

// export function fetchChats() {
// 	return new Promise((resolve) => setTimeout(() => resolve(MOCK_CHATS), 300));
// }

// export function fetchMessages(chatId) {
// 	return new Promise((resolve) =>
// 		setTimeout(() => resolve(MOCK_MESSAGES[chatId] || []), 200),
// 	);
// }

// export function sendMessage(_chatId, payload) {
// 	return new Promise((resolve) =>
// 		setTimeout(
// 			() =>
// 				resolve({
// 					id: `m${Date.now()}`,
// 					senderId: 'me',
// 					...payload,
// 					timestamp: new Date().toLocaleTimeString([], {
// 						hour: '2-digit',
// 						minute: '2-digit',
// 					}),
// 					type: payload.attachment ? 'attachment' : 'text',
// 				}),
// 			300,
// 		),
// 	);
// }

// export function searchChats(q) {
// 	return new Promise((resolve) => {
// 		const query = q.toLowerCase();
// 		const results = MOCK_CHATS.filter(
// 			(c) =>
// 				c.name.toLowerCase().includes(query) ||
// 				c.designation.toLowerCase().includes(query),
// 		);
// 		setTimeout(() => resolve(results), 200);
// 	});
// }

// export function markAllChatsRead() {
// 	return new Promise((resolve) =>
// 		setTimeout(() => resolve({ success: true }), 200),
// 	);
// }

// export function muteNotifications() {
// 	return new Promise((resolve) =>
// 		setTimeout(() => resolve({ success: true }), 200),
// 	);
// }

// ── Chats unread count (GET /api/chats/unread-count) ─────────────
// export function fetchChatsUnreadCount() {
// 	const count = MOCK_CHATS.reduce((sum, c) => sum + (c.unread || 0), 0);
// 	return new Promise((resolve) => setTimeout(() => resolve(count), 150));
// }

// ── Mark chat as seen (PATCH /api/chats/:chatId/mark-seen) ────────
// export function markChatSeen(_chatId) {
// 	return new Promise((resolve) =>
// 		setTimeout(() => resolve({ success: true }), 150),
// 	);
// }

// ── Notification mocks ────────────────────────────────────────────

// function daysAgo(n, hours = 10) {
// 	const d = new Date();
// 	d.setDate(d.getDate() - n);
// 	d.setHours(hours, 0, 0, 0);
// 	return d.toISOString();
// }

// const MOCK_NOTIFICATIONS = [
// 	// ── Event notification types ──────────────────────────────────────
// 	{
// 		_id: 'n_evt_approved_1',
// 		type: 'eventApproved',
// 		message: 'Your event "Alumni Tech Fest 2026" has been approved',
// 		sender: { _id: 'sys', name: 'System', avatar: null },
// 		relatedPostId: null,
// 		relatedEventId: 'my-evt-1',
// 		createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
// 		isRead: false,
// 	},
// 	{
// 		_id: 'n_evt_live_1',
// 		type: 'eventLive',
// 		message: 'Event "Live AMA" is now live! Join now',
// 		sender: { _id: 'sys', name: 'System', avatar: null },
// 		relatedPostId: null,
// 		relatedEventId: 'evt-1',
// 		createdAt: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
// 		isRead: false,
// 	},
// 	// ── New extended notification types (sync_request with actions, comment/reply/mention) ──
// 	{
// 		_id: 'n_sync_1',
// 		type: 'sync_request',
// 		message: 'Alex Johnson sent you a sync request',
// 		sender: { _id: 'u_alex', name: 'Alex Johnson', avatar: null },
// 		requestId: 'req_alex_1',
// 		relatedPostId: null,
// 		relatedEventId: null,
// 		createdAt: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
// 		isRead: false,
// 		connectionStatus: 'pending',
// 	},
// 	{
// 		_id: 'n_sync_2',
// 		type: 'sync_request',
// 		message: 'Priya Sharma sent you a sync request',
// 		sender: { _id: 'u_priya', name: 'Priya Sharma', avatar: null },
// 		requestId: 'req_priya_1',
// 		relatedPostId: null,
// 		relatedEventId: null,
// 		createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
// 		isRead: false,
// 		connectionStatus: 'pending',
// 	},
// 	{
// 		_id: 'n_comment_1',
// 		type: 'comment',
// 		message: 'Raj Patel commented on your post',
// 		sender: { _id: 'u_raj', name: 'Raj Patel', avatar: null },
// 		content: 'This is a really insightful perspective on the topic!',
// 		postId: '1',
// 		commentId: 'c1',
// 		relatedPostId: '1',
// 		relatedEventId: null,
// 		createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
// 		isRead: false,
// 	},
// 	{
// 		_id: 'n_reply_1',
// 		type: 'reply',
// 		message: 'Neha Gupta replied to your comment',
// 		sender: { _id: 'u_neha', name: 'Neha Gupta', avatar: null },
// 		content: 'Exactly! I totally agree with your point here.',
// 		postId: '2',
// 		commentId: 'c4',
// 		relatedPostId: '2',
// 		relatedEventId: null,
// 		createdAt: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
// 		isRead: true,
// 	},
// 	{
// 		_id: 'n_mention_1',
// 		type: 'mention',
// 		message: 'Vikram Singh mentioned you in a comment',
// 		sender: { _id: 'u_vikram', name: 'Vikram Singh', avatar: null },
// 		content:
// 			'@you should check out this opportunity, it aligns perfectly with your interests!',
// 		postId: '3',
// 		commentId: 'c7',
// 		relatedPostId: '3',
// 		relatedEventId: null,
// 		createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
// 		isRead: false,
// 	},
// 	// ── Original notifications ─────────────────────────────────────
// 	{
// 		_id: 'n1',
// 		type: 'sync_request',
// 		message: 'Alex Johnson sent you a sync request',
// 		sender: { _id: 'u1', name: 'Alex Johnson', avatar: null },
// 		requestId: 'req_n1',
// 		relatedPostId: null,
// 		relatedEventId: null,
// 		createdAt: daysAgo(0, new Date().getHours() - 1),
// 		isRead: false,
// 		connectionStatus: 'pending',
// 	},
// 	{
// 		_id: 'n2',
// 		type: 'like',
// 		message: 'Michael Lee liked your post about career guidance',
// 		sender: { _id: 'u2', name: 'Michael Lee', avatar: null },
// 		relatedPostId: 'p101',
// 		relatedEventId: null,
// 		createdAt: daysAgo(0, new Date().getHours() - 2),
// 		isRead: false,
// 	},
// 	{
// 		_id: 'n3',
// 		type: 'comment',
// 		message: 'Priya Sharma commented on your post: "Great insights!"',
// 		sender: { _id: 'u3', name: 'Priya Sharma', avatar: null },
// 		content: 'Great insights! Really enjoyed reading this.',
// 		postId: '1',
// 		commentId: 'c2',
// 		relatedPostId: 'p101',
// 		relatedEventId: null,
// 		createdAt: daysAgo(0, new Date().getHours() - 3),
// 		isRead: true,
// 	},
// 	{
// 		_id: 'n4',
// 		type: 'event_reminder',
// 		message: 'Reminder: Alumni Career Fair starts in 2 hours',
// 		sender: { _id: 'sys', name: 'System', avatar: null },
// 		relatedPostId: null,
// 		relatedEventId: 'e1',
// 		createdAt: daysAgo(0, new Date().getHours() - 4),
// 		isRead: false,
// 	},
// 	{
// 		_id: 'n5',
// 		type: 'post_tag',
// 		message: 'Sarah Chen tagged you in a post about MERN stack tips',
// 		sender: { _id: 'u4', name: 'Sarah Chen', avatar: null },
// 		relatedPostId: 'p202',
// 		relatedEventId: null,
// 		createdAt: daysAgo(1, 9),
// 		isRead: false,
// 	},
// 	{
// 		_id: 'n6',
// 		type: 'sync_request',
// 		message: 'Raj Verma sent you a sync request',
// 		sender: { _id: 'u5', name: 'Raj Verma', avatar: null },
// 		requestId: 'req_n6',
// 		relatedPostId: null,
// 		relatedEventId: null,
// 		createdAt: daysAgo(1, 14),
// 		isRead: true,
// 		connectionStatus: 'pending',
// 	},
// 	{
// 		_id: 'n7',
// 		type: 'event_alert',
// 		message: "New event: Alumni Networking Night 2026 — don't miss it!",
// 		sender: { _id: 'sys', name: 'System', avatar: null },
// 		relatedPostId: null,
// 		relatedEventId: 'e2',
// 		createdAt: daysAgo(1, 16),
// 		isRead: true,
// 	},
// 	{
// 		_id: 'n8',
// 		type: 'like',
// 		message: 'Aisha Patel and 4 others liked your post',
// 		sender: { _id: 'u6', name: 'Aisha Patel', avatar: null },
// 		relatedPostId: 'p303',
// 		relatedEventId: null,
// 		createdAt: daysAgo(2, 11),
// 		isRead: false,
// 	},
// 	{
// 		_id: 'n9',
// 		type: 'comment',
// 		message: 'Karthik Menon replied to your comment on the hackathon post',
// 		sender: { _id: 'u7', name: 'Karthik Menon', avatar: null },
// 		content: 'Karthik Menon replied to your comment on the hackathon post',
// 		postId: '3',
// 		commentId: 'c8',
// 		relatedPostId: 'p303',
// 		relatedEventId: null,
// 		createdAt: daysAgo(2, 15),
// 		isRead: true,
// 	},
// 	{
// 		_id: 'n10',
// 		type: 'post_tag',
// 		message: 'Deepa Krishnan tagged you in a Data Science resources post',
// 		sender: { _id: 'u8', name: 'Deepa Krishnan', avatar: null },
// 		relatedPostId: 'p404',
// 		relatedEventId: null,
// 		createdAt: daysAgo(3, 10),
// 		isRead: false,
// 	},
// 	{
// 		_id: 'n11',
// 		type: 'event_reminder',
// 		message: 'Reminder: Tech Talk on AI in Healthcare starts tomorrow',
// 		sender: { _id: 'sys', name: 'System', avatar: null },
// 		relatedPostId: null,
// 		relatedEventId: 'e3',
// 		createdAt: daysAgo(3, 18),
// 		isRead: true,
// 	},
// 	{
// 		_id: 'n12',
// 		type: 'sync_request',
// 		message: 'Sneha Kapoor accepted your sync request',
// 		sender: { _id: 'u9', name: 'Sneha Kapoor', avatar: null },
// 		requestId: 'req_n12',
// 		relatedPostId: null,
// 		relatedEventId: null,
// 		createdAt: daysAgo(4, 9),
// 		isRead: true,
// 		connectionStatus: 'connected',
// 	},
// 	{
// 		_id: 'n13',
// 		type: 'event_alert',
// 		message: 'New event: Startup Pitch Competition — Registration open now',
// 		sender: { _id: 'sys', name: 'System', avatar: null },
// 		relatedPostId: null,
// 		relatedEventId: 'e4',
// 		createdAt: daysAgo(4, 13),
// 		isRead: false,
// 	},
// 	{
// 		_id: 'n14',
// 		type: 'like',
// 		message: 'Vivek Joshi liked your profile update',
// 		sender: { _id: 'u10', name: 'Vivek Joshi', avatar: null },
// 		relatedPostId: 'p505',
// 		relatedEventId: null,
// 		createdAt: daysAgo(5, 11),
// 		isRead: true,
// 	},
// 	{
// 		_id: 'n15',
// 		type: 'comment',
// 		message: 'Meera Iyer commented on your post: "Really helpful, thanks!"',
// 		sender: { _id: 'u11', name: 'Meera Iyer', avatar: null },
// 		content: 'Really helpful, thanks! This is exactly what I needed.',
// 		postId: '2',
// 		commentId: 'c5',
// 		relatedPostId: 'p505',
// 		relatedEventId: null,
// 		createdAt: daysAgo(6, 14),
// 		isRead: true,
// 	},
// 	{
// 		_id: 'n_evt_approval_1',
// 		type: 'eventApprovalRequest',
// 		message: 'New event approval request from alumni',
// 		sender: { _id: 'alumni-user-999', name: 'Siddharth Rao', avatar: null },
// 		content: 'Siddharth Rao submitted a new event for approval',
// 		relatedEventId: 'pending-evt-1',
// 		createdAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
// 		isRead: false,
// 		eventTitle: 'Blockchain & Web3 Workshop',
// 		eventMode: 'Online',
// 		creatorName: 'Siddharth Rao',
// 	},
// ];

// export function fetchNotifications() {
// 	return new Promise((resolve) =>
// 		setTimeout(() => resolve([...MOCK_NOTIFICATIONS]), 350),
// 	);
// }

// export function fetchUnreadCount() {
// 	const count = MOCK_NOTIFICATIONS.filter((n) => !n.isRead).length;
// 	return new Promise((resolve) => setTimeout(() => resolve({ count }), 150));
// }

// export function markNotificationRead(_id) {
// 	return new Promise((resolve) =>
// 		setTimeout(() => resolve({ success: true }), 150),
// 	);
// }

// export function markAllNotificationsRead() {
// 	return new Promise((resolve) =>
// 		setTimeout(() => resolve({ success: true }), 200),
// 	);
// }

// export function clearAllNotifications() {
// 	return new Promise((resolve) =>
// 		setTimeout(() => resolve({ success: true }), 200),
// 	);
// }

// ── Event mocks ───────────────────────────────────────────────────

// function relativeDate(offsetDays, hour = 14, minute = 0) {
// 	const d = new Date();
// 	d.setDate(d.getDate() + offsetDays);
// 	d.setHours(hour, minute, 0, 0);
// 	return d.toISOString();
// }

// Compute dynamic time for demo-evt-5: 20 minutes from now (within the 30-min join window)
// const _inTwentyMins = new Date(Date.now() + 20 * 60 * 1000);
// const _demoEvt5Date = _inTwentyMins.toISOString().split('T')[0];
// const _demoEvt5Time = _inTwentyMins.toTimeString().slice(0, 5);

// const MOCK_EVENTS = [
// 	{
// 		id: 'demo-evt-1',
// 		title: 'Career Pathways in Data Science & AI',
// 		description:
// 			'A comprehensive panel discussion featuring data scientists and AI engineers from leading tech companies. Learn how to break into the field, what skills employers value most, and how to build a portfolio that stands out. Q&A session included — bring your questions!',
// 		date: relativeDate(7),
// 		time: '14:00',
// 		mode: 'Online',
// 		location: 'Online',
// 		bannerImage:
// 			'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=800',
// 		registeredCount: 150,
// 		maxCapacity: 150,
// 		totalCapacity: 150,
// 		meetingLink: 'https://meet.google.com/abc-defg-hij',
// 		creatorId: 'u5',
// 		status: 'live',
// 		hosts: [
// 			{
// 				id: 'u5',
// 				name: 'Deepa Krishnan',
// 				role: 'Data Scientist at Amazon',
// 				avatar: null,
// 			},
// 			{
// 				id: 'u16',
// 				name: 'Manish Gupta',
// 				role: 'Cloud Architect at AWS',
// 				avatar: null,
// 			},
// 		],
// 		speakers: [
// 			{
// 				id: 'u17',
// 				name: 'Pooja Verma',
// 				role: 'Data Analyst at Deloitte',
// 				avatar: null,
// 			},
// 			{
// 				id: 'host-s1',
// 				name: 'Aryan Mehta',
// 				role: 'ML Engineer at Microsoft',
// 				avatar: null,
// 			},
// 		],
// 		agenda: [
// 			{
// 				time: '2:00 PM',
// 				description: 'Welcome & panelist introductions',
// 			},
// 			{
// 				time: '2:15 PM',
// 				description: 'Career paths: academia vs industry',
// 			},
// 			{ time: '3:00 PM', description: 'Live Q&A with the audience' },
// 			{ time: '3:45 PM', description: 'Networking & closing remarks' },
// 		],
// 	},
// 	{
// 		id: 'demo-evt-2',
// 		title: 'Alumni Networking Night 2025',
// 		description:
// 			'An exclusive in-person evening bringing together graduates across all batches. Network with professionals from diverse industries, reconnect with batchmates, and forge meaningful connections that advance your career. Refreshments provided.',
// 		date: relativeDate(1),
// 		time: '10:00',
// 		mode: 'Offline',
// 		location: 'Alumni Hall, Main Campus, SKFGI',
// 		bannerImage:
// 			'https://images.unsplash.com/photo-1523580494863-6f3031224c94?w=800',
// 		registeredCount: 62,
// 		maxCapacity: 100,
// 		totalCapacity: 100,
// 		meetingLink: null,
// 		creatorId: 'u1',
// 		status: 'live',
// 		hosts: [
// 			{
// 				id: 'u1',
// 				name: 'Aisha Patel',
// 				role: 'Software Engineer at Google',
// 				avatar: null,
// 			},
// 			{
// 				id: 'u13',
// 				name: 'Anjali Singh',
// 				role: 'Frontend Dev at Razorpay',
// 				avatar: null,
// 			},
// 		],
// 		speakers: [
// 			{
// 				id: 'u3',
// 				name: 'Priya Nair',
// 				role: 'Product Manager at Flipkart',
// 				avatar: null,
// 			},
// 		],
// 		agenda: [
// 			{
// 				time: '6:00 PM',
// 				description: 'Welcome reception & registration',
// 			},
// 			{
// 				time: '6:30 PM',
// 				description: 'Opening address by Alumni Chapter President',
// 			},
// 			{ time: '7:00 PM', description: 'Structured networking rounds' },
// 			{ time: '8:30 PM', description: 'Open networking & dinner' },
// 		],
// 	},
// 	{
// 		id: 'demo-evt-3',
// 		title: 'Full-Stack Web Development Bootcamp',
// 		description:
// 			'An intensive 3-hour hands-on bootcamp covering modern full-stack development with React, Node.js, and MongoDB. Led by industry alumni with years of production experience. Participants will build and deploy a mini project by the end of the session.',
// 		date: relativeDate(3),
// 		time: '15:00',
// 		mode: 'Online',
// 		location: 'Online',
// 		bannerImage:
// 			'https://images.unsplash.com/photo-1591115765373-5207764f72e7?w=800',
// 		registeredCount: 112,
// 		maxCapacity: 200,
// 		totalCapacity: 200,
// 		meetingLink: 'https://meet.google.com/xyz-pqrs-tuv',
// 		creatorId: 'u9',
// 		status: 'live',
// 		hosts: [
// 			{
// 				id: 'u9',
// 				name: 'Meera Iyer',
// 				role: 'Full-Stack Dev at Zomato',
// 				avatar: null,
// 			},
// 			{
// 				id: 'u12',
// 				name: 'Rohit Kumar',
// 				role: 'DevOps Engineer at Infosys',
// 				avatar: null,
// 			},
// 		],
// 		speakers: [
// 			{
// 				id: 'u19',
// 				name: 'Divya Menon',
// 				role: 'Node.js Dev at Freshworks',
// 				avatar: null,
// 			},
// 			{
// 				id: 'host-s2',
// 				name: 'Sameer Jain',
// 				role: 'Senior React Engineer at PhonePe',
// 				avatar: null,
// 			},
// 		],
// 		agenda: [
// 			{
// 				time: '3:00 PM',
// 				description: 'Project setup & environment configuration',
// 			},
// 			{
// 				time: '3:45 PM',
// 				description: 'Building the REST API with Node & Express',
// 			},
// 			{
// 				time: '4:30 PM',
// 				description: 'Connecting React frontend to the backend',
// 			},
// 			{ time: '5:30 PM', description: 'Deployment & code walkthrough' },
// 		],
// 	},
// 	{
// 		id: 'demo-evt-4',
// 		title: 'Product Management Masterclass',
// 		description:
// 			'Join senior product managers from top Indian startups for a masterclass on the product lifecycle — from ideation and user research to roadmap planning and go-to-market execution. Real case studies from Ola, Paytm, and Meesho will be covered.',
// 		date: relativeDate(2),
// 		time: '11:00',
// 		mode: 'Offline',
// 		location: 'Seminar Hall A, Innovation Block, SKFGI',
// 		bannerImage:
// 			'https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=800',
// 		registeredCount: 85,
// 		maxCapacity: 150,
// 		totalCapacity: 150,
// 		meetingLink: null,
// 		creatorId: 'u3',
// 		status: 'live',
// 		hosts: [
// 			{
// 				id: 'u3',
// 				name: 'Priya Nair',
// 				role: 'Product Manager at Flipkart',
// 				avatar: null,
// 			},
// 			{
// 				id: 'host-s3',
// 				name: 'Ravi Shankar',
// 				role: 'CPO at a Series-B Startup',
// 				avatar: null,
// 			},
// 		],
// 		speakers: [
// 			{
// 				id: 'u7',
// 				name: 'Sneha Kapoor',
// 				role: 'UX Designer at Adobe',
// 				avatar: null,
// 			},
// 			{
// 				id: 'host-s4',
// 				name: 'Nisha Kulkarni',
// 				role: 'Senior PM at Swiggy',
// 				avatar: null,
// 			},
// 		],
// 		agenda: [
// 			{
// 				time: '11:00 AM',
// 				description: 'Keynote: What great PMs do differently',
// 			},
// 			{
// 				time: '12:00 PM',
// 				description: 'Case study: Product launches at scale',
// 			},
// 			{ time: '1:00 PM', description: 'Lunch & informal networking' },
// 			{
// 				time: '2:00 PM',
// 				description: 'Workshop: Writing a one-pager PRD',
// 			},
// 		],
// 	},
// 	{
// 		id: 'demo-evt-5',
// 		title: 'Live Tech Talk: Building Scalable Systems',
// 		description:
// 			'A fast-paced live session on designing and scaling backend systems — covering microservices, caching strategies, database sharding, and API design patterns. Ideal for students preparing for system design interviews or building production applications.',
// 		date: _demoEvt5Date,
// 		time: _demoEvt5Time,
// 		mode: 'Online',
// 		location: 'Online',
// 		bannerImage:
// 			'https://images.unsplash.com/photo-1559223607-a43c990c692c?w=800',
// 		registeredCount: 73,
// 		maxCapacity: 100,
// 		totalCapacity: 100,
// 		meetingLink: 'https://meet.google.com/live-sys-design',
// 		creatorId: 'u4',
// 		status: 'live',
// 		hosts: [
// 			{
// 				id: 'u4',
// 				name: 'Karthik Menon',
// 				role: 'Robotics Engineer at ISRO',
// 				avatar: null,
// 			},
// 			{
// 				id: 'u16',
// 				name: 'Manish Gupta',
// 				role: 'Cloud Architect at AWS',
// 				avatar: null,
// 			},
// 		],
// 		speakers: [
// 			{
// 				id: 'host-s5',
// 				name: 'Venkat Iyer',
// 				role: 'Principal Engineer at Infosys',
// 				avatar: null,
// 			},
// 		],
// 		agenda: [
// 			{ time: 'Start', description: 'Intro: Why scalability matters' },
// 			{
// 				time: '+15 min',
// 				description: 'Microservices vs monoliths — when to choose what',
// 			},
// 			{
// 				time: '+30 min',
// 				description: 'Live architecture breakdown & Q&A',
// 			},
// 		],
// 	},
// 	{
// 		id: 'evt-1',
// 		title: 'Live AMA: Breaking into Product Management',
// 		description:
// 			'Join us for a live Ask Me Anything session with senior PMs from Flipkart and Amazon. Get your career questions answered in real time by industry veterans.',
// 		date: relativeDate(0),
// 		time: '4:00 PM – 5:30 PM',
// 		mode: 'Online',
// 		location: 'Online',
// 		bannerImage: null,
// 		registeredCount: 142,
// 		maxCapacity: 200,
// 		meetingLink: null,
// 		creatorId: 'u3',
// 		totalCapacity: 200,
// 		status: 'live',
// 		hosts: [
// 			{
// 				id: 'u3',
// 				name: 'Priya Nair',
// 				role: 'Product Manager at Flipkart',
// 				avatar: null,
// 			},
// 		],
// 		speakers: [
// 			{
// 				id: 'u5',
// 				name: 'Deepa Krishnan',
// 				role: 'Senior PM at Amazon',
// 				avatar: null,
// 			},
// 		],
// 		agenda: [
// 			{ time: '4:00 PM', description: 'Welcome & introductions' },
// 			{ time: '4:10 PM', description: 'PM career path overview' },
// 			{ time: '4:30 PM', description: 'Open Q&A session' },
// 			{ time: '5:20 PM', description: 'Closing remarks & resources' },
// 		],
// 	},
// 	{
// 		id: 'evt-2',
// 		title: 'Hackathon Kickoff: Build for Impact 2026',
// 		description:
// 			'A 24-hour hackathon where student teams tackle real social problems with technology. Alumni mentors will be available throughout. Form your team and register now!',
// 		date: relativeDate(0),
// 		time: '9:00 AM – 9:00 AM (next day)',
// 		mode: 'Offline',
// 		location: 'Innovation Hub, Block C, SKFGI Campus',
// 		bannerImage: null,
// 		registeredCount: 88,
// 		maxCapacity: 120,
// 		meetingLink: null,
// 		creatorId: 'u4',
// 		totalCapacity: 120,
// 		status: 'live',
// 		hosts: [
// 			{
// 				id: 'u4',
// 				name: 'Karthik Menon',
// 				role: 'Robotics Engineer at ISRO',
// 				avatar: null,
// 			},
// 		],
// 		speakers: [],
// 		agenda: [
// 			{
// 				time: '9:00 AM',
// 				description: 'Opening ceremony & problem statement reveal',
// 			},
// 			{ time: '9:30 AM', description: 'Hacking begins' },
// 			{ time: '6:00 PM', description: 'Mid-way check-in with mentors' },
// 			{ time: '9:00 AM+1', description: 'Submissions & presentations' },
// 		],
// 	},
// 	{
// 		id: 'evt-3',
// 		title: 'Alumni Career Fair 2026',
// 		description:
// 			'Connect with over 40 companies hiring from our alumni network. Bring your resume, explore opportunities, and network with hiring managers in person.',
// 		date: relativeDate(3),
// 		time: '10:00 AM – 4:00 PM',
// 		mode: 'Offline',
// 		location: 'Main Auditorium, SKFGI Campus',
// 		bannerImage: null,
// 		registeredCount: 215,
// 		maxCapacity: 300,
// 		meetingLink: null,
// 		creatorId: 'u1',
// 		totalCapacity: 300,
// 		status: 'live',
// 		hosts: [
// 			{
// 				id: 'u1',
// 				name: 'Aisha Patel',
// 				role: 'Software Engineer at Google',
// 				avatar: null,
// 			},
// 			{
// 				id: 'u12',
// 				name: 'Rohit Kumar',
// 				role: 'DevOps Engineer at Infosys',
// 				avatar: null,
// 			},
// 		],
// 		speakers: [],
// 		agenda: [
// 			{ time: '10:00 AM', description: 'Registration & welcome' },
// 			{ time: '11:00 AM', description: 'Company booths open' },
// 			{ time: '1:00 PM', description: 'Lunch break & networking' },
// 			{
// 				time: '2:00 PM',
// 				description: 'Panel: Navigating your first job',
// 			},
// 			{ time: '3:30 PM', description: 'Closing & announcements' },
// 		],
// 	},
// 	{
// 		id: 'evt-4',
// 		title: 'Tech Talk: AI in Healthcare',
// 		description:
// 			'Exploring how artificial intelligence is transforming diagnostics, drug discovery, and patient care. Featuring speakers from top research labs and healthcare startups.',
// 		date: relativeDate(7),
// 		time: '5:00 PM – 7:00 PM',
// 		mode: 'Online',
// 		location: 'Online',
// 		bannerImage: null,
// 		registeredCount: 67,
// 		maxCapacity: 150,
// 		meetingLink: null,
// 		creatorId: 'u5',
// 		totalCapacity: 150,
// 		status: 'live',
// 		hosts: [
// 			{
// 				id: 'u5',
// 				name: 'Deepa Krishnan',
// 				role: 'Data Scientist at Amazon',
// 				avatar: null,
// 			},
// 		],
// 		speakers: [
// 			{
// 				id: 'u17',
// 				name: 'Pooja Verma',
// 				role: 'Data Analyst at Deloitte',
// 				avatar: null,
// 			},
// 		],
// 		agenda: [],
// 	},
// 	{
// 		id: 'evt-5',
// 		title: 'Startup Pitch Night',
// 		description:
// 			"Watch five student startup teams pitch their ideas to a panel of alumni investors and entrepreneurs. Audience voting determines the people's choice award.",
// 		date: relativeDate(10),
// 		time: '6:00 PM – 9:00 PM',
// 		mode: 'Offline',
// 		location: 'Seminar Hall A, SKFGI Campus',
// 		bannerImage: null,
// 		registeredCount: 54,
// 		maxCapacity: 100,
// 		meetingLink: null,
// 		creatorId: 'u13',
// 		totalCapacity: 100,
// 		status: 'live',
// 		hosts: [
// 			{
// 				id: 'u13',
// 				name: 'Anjali Singh',
// 				role: 'Frontend Dev at Razorpay',
// 				avatar: null,
// 			},
// 		],
// 		speakers: [],
// 		agenda: [],
// 	},
// 	{
// 		id: 'evt-6',
// 		title: 'Resume & LinkedIn Masterclass',
// 		description:
// 			'A hands-on workshop to craft a compelling resume and a standout LinkedIn profile. Tailored for final-year students and recent graduates entering the job market.',
// 		date: relativeDate(14),
// 		time: '3:00 PM – 5:00 PM',
// 		mode: 'Online',
// 		location: 'Online',
// 		bannerImage: null,
// 		registeredCount: 98,
// 		maxCapacity: 200,
// 		meetingLink: null,
// 		creatorId: 'u7',
// 		totalCapacity: 200,
// 		status: 'live',
// 		hosts: [
// 			{
// 				id: 'u7',
// 				name: 'Sneha Kapoor',
// 				role: 'UX Designer at Adobe',
// 				avatar: null,
// 			},
// 		],
// 		speakers: [
// 			{
// 				id: 'u16',
// 				name: 'Manish Gupta',
// 				role: 'Cloud Architect at AWS',
// 				avatar: null,
// 			},
// 		],
// 		agenda: [],
// 	},
// 	{
// 		id: 'pending-evt-1',
// 		_id: 'pending-evt-1',
// 		title: 'Blockchain & Web3 Workshop',
// 		description:
// 			'An in-depth hands-on workshop exploring the fundamentals of blockchain technology, smart contracts, and the Web3 ecosystem. Attendees will build a basic decentralized app (dApp) from scratch and understand real-world use cases across finance, supply chain, and identity management.',
// 		about: 'An in-depth hands-on workshop exploring the fundamentals of blockchain technology, smart contracts, and the Web3 ecosystem. Attendees will build a basic decentralized app (dApp) from scratch and understand real-world use cases across finance, supply chain, and identity management.',
// 		date: relativeDate(10),
// 		time: '11:00 AM – 2:00 PM',
// 		mode: 'Online',
// 		location: 'Online',
// 		bannerImage: 'https://picsum.photos/seed/blockchain2025/800/400',
// 		registeredCount: 0,
// 		maxCapacity: 120,
// 		totalCapacity: 120,
// 		meetingLink: null,
// 		creatorId: 'alumni-user-999',
// 		creatorName: 'Siddharth Rao',
// 		status: 'pending',
// 		isLive: false,
// 		hosts: [
// 			{
// 				id: 'alumni-user-999',
// 				name: 'Siddharth Rao',
// 				role: 'Blockchain Developer at ConsenSys',
// 				avatar: null,
// 			},
// 		],
// 		speakers: [
// 			{
// 				id: 'sp-blk-1',
// 				name: 'Riya Deshmukh',
// 				role: 'Web3 Architect at Polygon',
// 				avatar: null,
// 			},
// 			{
// 				id: 'sp-blk-2',
// 				name: 'Karan Malhotra',
// 				role: 'Smart Contract Engineer at OpenZeppelin',
// 				avatar: null,
// 			},
// 		],
// 		agenda: [
// 			{
// 				time: '11:00 AM',
// 				description: 'Introduction to blockchain & distributed ledgers',
// 			},
// 			{
// 				time: '11:45 AM',
// 				description: 'Smart contracts deep dive with Solidity',
// 			},
// 			{
// 				time: '12:30 PM',
// 				description: 'Building your first dApp — live coding session',
// 			},
// 			{ time: '1:30 PM', description: 'Real-world Web3 use cases & Q&A' },
// 		],
// 	},
// 	{
// 		id: 'pending-evt-2',
// 		_id: 'pending-evt-2',
// 		title: 'Product Management Bootcamp',
// 		description:
// 			'A full-day immersive bootcamp designed for students and early-career professionals looking to break into product management. Cover roadmap thinking, PRD writing, stakeholder communication, and metrics-driven decision making through real case studies from top tech companies.',
// 		about: 'A full-day immersive bootcamp designed for students and early-career professionals looking to break into product management. Cover roadmap thinking, PRD writing, stakeholder communication, and metrics-driven decision making through real case studies from top tech companies.',
// 		date: relativeDate(18),
// 		time: '10:00 AM – 5:00 PM',
// 		mode: 'Offline',
// 		location: 'Seminar Hall B, Main Campus, SKFGI',
// 		bannerImage: 'https://picsum.photos/seed/pmbootcamp/800/400',
// 		registeredCount: 0,
// 		maxCapacity: 60,
// 		totalCapacity: 60,
// 		meetingLink: null,
// 		creatorId: 'alumni-user-999',
// 		creatorName: 'Siddharth Rao',
// 		status: 'pending',
// 		isLive: false,
// 		hosts: [
// 			{
// 				id: 'alumni-user-999',
// 				name: 'Siddharth Rao',
// 				role: 'Blockchain Developer at ConsenSys',
// 				avatar: null,
// 			},
// 			{
// 				id: 'sp-pm-host',
// 				name: 'Priyanka Nair',
// 				role: 'Senior Product Manager at Flipkart',
// 				avatar: null,
// 			},
// 		],
// 		speakers: [
// 			{
// 				id: 'sp-pm-1',
// 				name: 'Arjun Shetty',
// 				role: 'Director of Product at Swiggy',
// 				avatar: null,
// 			},
// 		],
// 		agenda: [
// 			{ time: '10:00 AM', description: 'What is PM? Myths vs reality' },
// 			{
// 				time: '11:00 AM',
// 				description: 'Writing your first PRD — live exercise',
// 			},
// 			{ time: '1:00 PM', description: 'Lunch break & networking' },
// 			{
// 				time: '2:00 PM',
// 				description: 'Roadmapping & prioritisation frameworks',
// 			},
// 			{ time: '3:30 PM', description: 'Mock PM interview practice' },
// 			{ time: '4:30 PM', description: 'Q&A & closing remarks' },
// 		],
// 	},
// 	{
// 		id: 'pending-evt-3',
// 		_id: 'pending-evt-3',
// 		title: 'Open Source Contribution Sprint',
// 		description:
// 			'A collaborative coding event where students and alumni contribute to real open source projects together. Learn how to navigate GitHub issues, write quality pull requests, and get code reviewed by experienced maintainers. All skill levels welcome — beginners will be paired with mentors.',
// 		about: 'A collaborative coding event where students and alumni contribute to real open source projects together. Learn how to navigate GitHub issues, write quality pull requests, and get code reviewed by experienced maintainers. All skill levels welcome — beginners will be paired with mentors.',
// 		date: relativeDate(25),
// 		time: '9:00 AM – 1:00 PM',
// 		mode: 'Online',
// 		location: 'Online',
// 		bannerImage: 'https://picsum.photos/seed/opensource2025/800/400',
// 		registeredCount: 0,
// 		maxCapacity: 200,
// 		totalCapacity: 200,
// 		meetingLink: null,
// 		creatorId: 'alumni-user-999',
// 		creatorName: 'Siddharth Rao',
// 		status: 'pending',
// 		isLive: false,
// 		hosts: [
// 			{
// 				id: 'alumni-user-999',
// 				name: 'Siddharth Rao',
// 				role: 'Blockchain Developer at ConsenSys',
// 				avatar: null,
// 			},
// 		],
// 		speakers: [
// 			{
// 				id: 'sp-os-1',
// 				name: 'Tejas Kumar',
// 				role: 'Open Source Lead at GitHub',
// 				avatar: null,
// 			},
// 			{
// 				id: 'sp-os-2',
// 				name: 'Divya Menon',
// 				role: 'Core Contributor, React',
// 				avatar: null,
// 			},
// 		],
// 		agenda: [
// 			{
// 				time: '9:00 AM',
// 				description: 'Orientation & project walkthroughs',
// 			},
// 			{
// 				time: '9:30 AM',
// 				description: 'Pick your issue & start contributing',
// 			},
// 			{
// 				time: '11:00 AM',
// 				description: 'Code review & PR feedback round',
// 			},
// 			{ time: '12:00 PM', description: 'Showcase merged PRs & wrap-up' },
// 		],
// 	},
// ];

// export function fetchEvents() {
// 	return new Promise((resolve) =>
// 		setTimeout(() => resolve([...MOCK_EVENTS]), 400),
// 	);
// }

// export function fetchEventById(id) {
// 	return new Promise((resolve) =>
// 		setTimeout(() => {
// 			// Search MOCK_EVENTS first
// 			let found = MOCK_EVENTS.find((e) => e.id === id || e._id === id);
// 			// Fall back to MOCK_MY_EVENTS
// 			if (!found) {
// 				found = MOCK_MY_EVENTS.find((e) => e._id === id || e.id === id);
// 			}
// 			if (!found) {
// 				resolve(null);
// 				return;
// 			}
// 			// Normalize: ensure both id and _id are set
// 			const normalized = {
// 				...found,
// 				id: found.id || found._id,
// 				_id: found._id || found.id,
// 				// Map banner -> bannerImage for EventDetailsLeft compatibility
// 				bannerImage: found.bannerImage || found.banner || null,
// 				// Map about -> description for EventDetailsLeft compatibility
// 				description: found.description || found.about || '',
// 			};
// 			resolve(normalized);
// 		}, 400),
// 	);
// }

// export function fetchRegisteredEvents() {
// 	return new Promise((resolve) =>
// 		setTimeout(() => {
// 			// Hardcoded demo registrations — always show these as registered for demo purposes
// 			const hardcoded = [
// 				'evt-3',
// 				'evt-4',
// 				'demo-evt-3',
// 				'demo-evt-4',
// 				'demo-evt-5',
// 			];
// 			// Also read any events the user dynamically registered for (saved by registerForEvent())
// 			let stored = [];
// 			try {
// 				stored = JSON.parse(
// 					localStorage.getItem('asc_registered_events') || '[]',
// 				);
// 				if (!Array.isArray(stored)) stored = [];
// 			} catch {
// 				stored = [];
// 			}
// 			// Return the union of both lists
// 			const merged = Array.from(new Set([...hardcoded, ...stored]));
// 			resolve(merged);
// 		}, 300),
// 	);
// }

// export function registerForEvent(_eventId) {
// 	return new Promise((resolve) =>
// 		setTimeout(
// 			() =>
// 				resolve({
// 					success: true,
// 					message: 'Successfully registered for event',
// 				}),
// 			600,
// 		),
// 	);
// }

// export function createEvent(_payload) {
// 	return new Promise((resolve) =>
// 		setTimeout(
// 			() =>
// 				resolve({
// 					success: true,
// 					id: `evt-new-${Date.now()}`,
// 					message: 'Event submitted for approval',
// 				}),
// 			800,
// 		),
// 	);
// }

// ── Profile update (PATCH /api/profile/update) ────────────────────
// export function updateProfile(_section, _data) {
// 	return new Promise((resolve) =>
// 		setTimeout(() => resolve({ success: true }), 400),
// 	);
// }

// ── Comments API ──────────────────────────────────────────────────

const MOCK_COMMENTS = {
	1: [
		{
			_id: 'c1',
			user: { id: 'u2', name: 'Rahul Sharma', avatar: null },
			content:
				'Really insightful post! Networking events like these are what makes this platform special.',
			createdAt: new Date(Date.now() - 90 * 60000).toISOString(),
			likes: 5,
			isLiked: false,
			isPinned: true,
			replies: [
				{
					_id: 'r1',
					user: { id: 'u3', name: 'Priya Nair', avatar: null },
					content:
						'@Rahul Sharma Completely agree! The mentorship sessions were gold.',
					createdAt: new Date(Date.now() - 60 * 60000).toISOString(),
					likes: 2,
					isLiked: false,
				},
			],
		},
		{
			_id: 'c2',
			user: { id: 'u3', name: 'Priya Nair', avatar: null },
			content:
				"I was there too! The panel on product careers was amazing. Can't wait for next year.",
			createdAt: new Date(Date.now() - 70 * 60000).toISOString(),
			likes: 3,
			isLiked: false,
			isPinned: false,
			replies: [],
		},
		{
			_id: 'c3',
			user: { id: 'u4', name: 'Karthik Menon', avatar: null },
			content:
				'Would love to attend the next edition. Are the recordings available anywhere?',
			createdAt: new Date(Date.now() - 45 * 60000).toISOString(),
			likes: 1,
			isLiked: false,
			isPinned: false,
			replies: [
				{
					_id: 'r2',
					user: { id: 'u5', name: 'Deepa Krishnan', avatar: null },
					content:
						'@Karthik Menon They usually post the recordings on the Events page within a week.',
					createdAt: new Date(Date.now() - 30 * 60000).toISOString(),
					likes: 0,
					isLiked: false,
				},
			],
		},
	],
	2: [
		{
			_id: 'c4',
			user: { id: 'u1', name: 'Aisha Patel', avatar: null },
			content:
				'Happy to help! I went through a similar journey. DM me and we can set up a call.',
			createdAt: new Date(Date.now() - 3 * 60 * 60000).toISOString(),
			likes: 12,
			isLiked: false,
			isPinned: true,
			replies: [
				{
					_id: 'r3',
					user: { id: 'u2', name: 'Rahul Sharma', avatar: null },
					content:
						'@Aisha Patel Thank you so much, sending a DM now!',
					createdAt: new Date(
						Date.now() - 2 * 60 * 60000,
					).toISOString(),
					likes: 1,
					isLiked: false,
				},
			],
		},
		{
			_id: 'c5',
			user: { id: 'u5', name: 'Deepa Krishnan', avatar: null },
			content:
				"Check out fast.ai and Kaggle's intro courses. Both are fantastic for getting started.",
			createdAt: new Date(Date.now() - 2.5 * 60 * 60000).toISOString(),
			likes: 8,
			isLiked: false,
			isPinned: false,
			replies: [],
		},
		{
			_id: 'c6',
			user: { id: 'u7', name: 'Sneha Kapoor', avatar: null },
			content:
				'The alumni network here is so supportive. Good luck with your ML journey!',
			createdAt: new Date(Date.now() - 1 * 60 * 60000).toISOString(),
			likes: 4,
			isLiked: false,
			isPinned: false,
			replies: [],
		},
	],
	3: [
		{
			_id: 'c7',
			user: { id: 'u2', name: 'Rahul Sharma', avatar: null },
			content:
				"Just registered! Will there be a recording for those who can't make the live session?",
			createdAt: new Date(Date.now() - 5 * 60 * 60000).toISOString(),
			likes: 6,
			isLiked: false,
			isPinned: false,
			replies: [
				{
					_id: 'r4',
					user: { id: 'u3', name: 'Priya Nair', avatar: null },
					content:
						"@Rahul Sharma Yes! We'll share the recording link here after the session.",
					createdAt: new Date(
						Date.now() - 4 * 60 * 60000,
					).toISOString(),
					likes: 3,
					isLiked: false,
				},
			],
		},
		{
			_id: 'c8',
			user: { id: 'u4', name: 'Karthik Menon', avatar: null },
			content:
				'This is exactly what students need — direct guidance from industry leaders. Thanks for organizing!',
			createdAt: new Date(Date.now() - 4 * 60 * 60000).toISOString(),
			likes: 9,
			isLiked: false,
			isPinned: false,
			replies: [],
		},
	],
};

// In-memory state for toggling likes across the session
// const _likeState = {};

// export function fetchComments(postId) {
// 	const key = String(postId);
// 	const data = MOCK_COMMENTS[key] || [];
// 	return new Promise((resolve) =>
// 		setTimeout(() => resolve(JSON.parse(JSON.stringify(data))), 300),
// 	);
// }

// export function createComment({ postId, content, parentId }) {
// 	const newComment = {
// 		_id: `c_${Date.now()}`,
// 		user: { id: 'demo-1', name: 'Demo Student', avatar: null },
// 		content,
// 		createdAt: new Date().toISOString(),
// 		likes: 0,
// 		isLiked: false,
// 		isPinned: false,
// 		replies: [],
// 	};
// 	if (!parentId) {
// 		const key = String(postId);
// 		if (!MOCK_COMMENTS[key]) MOCK_COMMENTS[key] = [];
// 		MOCK_COMMENTS[key].push(newComment);
// 	}
// 	return new Promise((resolve) =>
// 		setTimeout(() => resolve({ ...newComment }), 350),
// 	);
// }

// export function likeComment(commentId) {
// 	const current = _likeState[commentId] || false;
// 	_likeState[commentId] = !current;
// 	return new Promise((resolve) =>
// 		setTimeout(
// 			() =>
// 				resolve({
// 					commentId,
// 					isLiked: !current,
// 					likes: !current ? 1 : 0,
// 				}),
// 			150,
// 		),
// 	);
// }

// export function editComment(commentId, content) {
// 	return new Promise((resolve) =>
// 		setTimeout(() => resolve({ commentId, content }), 300),
// 	);
// }

// export function deleteComment(_commentId) {
// 	return new Promise((resolve) =>
// 		setTimeout(() => resolve({ success: true }), 250),
// 	);
// }

// export function pinComment(_commentId) {
// 	return new Promise((resolve) =>
// 		setTimeout(() => resolve({ success: true }), 200),
// 	);
// }

// export function reportComment(_commentId) {
// 	return new Promise((resolve) =>
// 		setTimeout(() => resolve({ success: true }), 200),
// 	);
// }

// ── Suggestion mocks ──────────────────────────────────────────────

// export function fetchAlumniSuggestions() {
// 	return new Promise((resolve) =>
// 		setTimeout(() => resolve([...MOCK_ALUMNI_SUGGESTIONS]), 350),
// 	);
// }

// export function fetchProfileSuggestions() {
// 	return new Promise((resolve) =>
// 		setTimeout(() => resolve([...MOCK_PROFILE_SUGGESTIONS]), 350),
// 	);
// }

// export function sendConnectionRequest(_payload) {
// 	return new Promise((resolve) =>
// 		setTimeout(
// 			() => resolve({ success: true, message: 'Request sent' }),
// 			400,
// 		),
// 	);
// }

const MOCK_ALUMNI_SUGGESTIONS = [
	{
		id: 'as1',
		name: 'Aisha Patel',
		designation: 'Software Engineer at Google',
		skills: ['React', 'Node.js', 'MongoDB'],
		mutualConnections: 5,
		role: 'alumni',
		avatarColor: 'indigo',
	},
	{
		id: 'as2',
		name: 'Priya Nair',
		designation: 'Product Manager at Flipkart',
		skills: ['UI/UX', 'React', 'Strategy'],
		mutualConnections: 8,
		role: 'alumni',
		avatarColor: 'violet',
	},
	{
		id: 'as3',
		name: 'Deepa Krishnan',
		designation: 'Data Scientist at Amazon',
		skills: ['Python', 'Data Science', 'Java'],
		mutualConnections: 6,
		role: 'alumni',
		avatarColor: 'emerald',
	},
	{
		id: 'as4',
		name: 'Karthik Menon',
		designation: 'Robotics Engineer at ISRO',
		skills: ['Java', 'DevOps'],
		mutualConnections: 2,
		role: 'alumni',
		avatarColor: 'sky',
	},
	{
		id: 'as5',
		name: 'Sneha Kapoor',
		designation: 'UX Designer at Adobe',
		skills: ['UI/UX', 'React'],
		mutualConnections: 4,
		role: 'alumni',
		avatarColor: 'rose',
	},
	{
		id: 'as6',
		name: 'Meera Iyer',
		designation: 'Full-Stack Dev at Zomato',
		skills: ['React', 'Node.js'],
		mutualConnections: 7,
		role: 'alumni',
		avatarColor: 'teal',
	},
	{
		id: 'as7',
		name: 'Rohit Kumar',
		designation: 'DevOps Engineer at Infosys',
		skills: ['DevOps', 'Node.js'],
		mutualConnections: 5,
		role: 'alumni',
		avatarColor: 'amber',
	},
	{
		id: 'as8',
		name: 'Anjali Singh',
		designation: 'Frontend Dev at Razorpay',
		skills: ['React', 'UI/UX'],
		mutualConnections: 9,
		role: 'alumni',
		avatarColor: 'fuchsia',
	},
	{
		id: 'as9',
		name: 'Kavita Reddy',
		designation: 'Java Dev at TCS',
		skills: ['Java', 'Python'],
		mutualConnections: 4,
		role: 'alumni',
		avatarColor: 'violet',
	},
	{
		id: 'as10',
		name: 'Manish Gupta',
		designation: 'Cloud Architect at AWS',
		skills: ['DevOps', 'Java'],
		mutualConnections: 6,
		role: 'alumni',
		avatarColor: 'sky',
	},
];

const MOCK_PROFILE_SUGGESTIONS = [
	{
		id: 'ps1',
		name: 'Rahul Sharma',
		designation: 'ML Research Intern at IIT',
		skills: ['Python', 'Data Science'],
		mutualConnections: 3,
		role: 'student',
		avatarColor: 'emerald',
	},
	{
		id: 'ps2',
		name: 'Arjun Reddy',
		designation: 'MBA Student | Finance',
		skills: ['UI/UX', 'Strategy'],
		mutualConnections: 1,
		role: 'student',
		avatarColor: 'amber',
	},
	{
		id: 'ps3',
		name: 'Vivek Joshi',
		designation: '2nd Year MBA | Strategy',
		skills: ['Data Science'],
		mutualConnections: 0,
		role: 'student',
		avatarColor: 'sky',
	},
	{
		id: 'ps4',
		name: 'Nikhil Bose',
		designation: 'Mechanical Eng | EV Enthusiast',
		skills: ['Java', 'DevOps'],
		mutualConnections: 2,
		role: 'student',
		avatarColor: 'rose',
	},
	{
		id: 'ps5',
		name: 'Akash Mishra',
		designation: '2nd Year CSE | Competitive Coder',
		skills: ['Java', 'Python'],
		mutualConnections: 0,
		role: 'student',
		avatarColor: 'violet',
	},
	{
		id: 'ps6',
		name: 'Suresh Iyer',
		designation: 'CS Final Year | Web Dev',
		skills: ['React', 'Node.js', 'MongoDB'],
		mutualConnections: 1,
		role: 'student',
		avatarColor: 'indigo',
	},
	{
		id: 'ps7',
		name: 'Tanvi Shah',
		designation: 'Marketing Lead at Swiggy',
		skills: ['UI/UX', 'Python'],
		mutualConnections: 3,
		role: 'alumni',
		avatarColor: 'teal',
	},
	{
		id: 'ps8',
		name: 'Pooja Verma',
		designation: 'Data Analyst at Deloitte',
		skills: ['Data Science', 'Python'],
		mutualConnections: 3,
		role: 'alumni',
		avatarColor: 'fuchsia',
	},
	{
		id: 'ps9',
		name: 'Divya Menon',
		designation: 'Node.js Dev at Freshworks',
		skills: ['Node.js', 'React'],
		mutualConnections: 5,
		role: 'alumni',
		avatarColor: 'emerald',
	},
	{
		id: 'ps10',
		name: 'Sanjay Pillai',
		designation: 'UX Lead at Myntra',
		skills: ['UI/UX', 'React', 'Node.js'],
		mutualConnections: 7,
		role: 'alumni',
		avatarColor: 'sky',
	},
];

// ── My Events mock (GET /api/events/my) ───────────────────────────

const MOCK_MY_EVENTS = [
	{
		_id: 'my-evt-1',
		title: 'Annual Alumni Innovation Summit 2026',
		banner: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800',
		date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
		mode: 'Offline',
		location: 'Main Auditorium, SKFGI Campus',
		registeredCount: 44,
		totalCapacity: 100,
		maxCapacity: 100,
		status: 'approved',
		meetingLink: null,
		creatorId: 'demo-2',
		about: 'A full-day innovation summit bringing together alumni professionals and current students to collaborate, share insights, and explore emerging trends in technology and entrepreneurship. Features keynote talks, startup showcases, panel discussions, and structured networking sessions.',
		time: '10:00',
		agenda: [
			{ time: '10:00 AM', description: 'Inauguration & welcome address' },
			{
				time: '11:00 AM',
				description: 'Keynote: Tech trends shaping the next decade',
			},
			{
				time: '1:00 PM',
				description: 'Student startup showcase & alumni mentoring',
			},
			{
				time: '3:30 PM',
				description: 'Panel: Industry insights & career opportunities',
			},
		],
		hosts: [
			{
				id: 'demo-2',
				name: 'Demo Alumni',
				role: 'Event Organiser',
				avatar: null,
			},
			{
				id: 'u1',
				name: 'Aisha Patel',
				role: 'Software Engineer at Google',
				avatar: null,
			},
		],
		speakers: [
			{
				id: 'u5',
				name: 'Deepa Krishnan',
				role: 'Data Scientist at Amazon',
				avatar: null,
			},
			{
				id: 'u16',
				name: 'Manish Gupta',
				role: 'Cloud Architect at AWS',
				avatar: null,
			},
		],
	},
	{
		_id: 'my-evt-2',
		title: 'Resume & LinkedIn Profile Masterclass',
		banner: 'https://images.unsplash.com/photo-1591115765373-5207764f72e7?w=800',
		date: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000).toISOString(),
		mode: 'Online',
		location: 'Online',
		registeredCount: 78,
		totalCapacity: 150,
		maxCapacity: 150,
		status: 'approved',
		meetingLink: null,
		creatorId: 'demo-2',
		about: 'A practical, hands-on workshop designed for final-year students and recent graduates. Learn how to craft a compelling resume that gets past ATS systems, and build a LinkedIn profile that attracts recruiters. Includes live profile reviews and personalised feedback.',
		time: '15:00',
		agenda: [
			{
				time: '3:00 PM',
				description: 'Resume structure: sections that matter',
			},
			{
				time: '3:45 PM',
				description: 'ATS optimisation tips & keyword strategy',
			},
			{
				time: '4:30 PM',
				description: 'LinkedIn profile deep-dive & live review',
			},
			{
				time: '5:30 PM',
				description: 'Q&A and 1-on-1 feedback sessions',
			},
		],
		hosts: [
			{
				id: 'demo-2',
				name: 'Demo Alumni',
				role: 'Event Organiser',
				avatar: null,
			},
			{
				id: 'u7',
				name: 'Sneha Kapoor',
				role: 'UX Designer at Adobe',
				avatar: null,
			},
		],
		speakers: [
			{
				id: 'u3',
				name: 'Priya Nair',
				role: 'Product Manager at Flipkart',
				avatar: null,
			},
		],
	},
	{
		_id: 'my-evt-3',
		title: 'Startup Founders Panel: From Campus to Company',
		banner: 'https://images.unsplash.com/photo-1559223607-a43c990c692c?w=800',
		date: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000).toISOString(),
		mode: 'Online',
		location: 'Online',
		registeredCount: 0,
		totalCapacity: 200,
		maxCapacity: 200,
		status: 'pending',
		meetingLink: null,
		creatorId: 'demo-2',
		about: 'Hear directly from alumni who built successful startups after graduation. This candid panel covers fundraising challenges, product pivots, hiring your first team, and the realities of founder life. An unmissable session for aspiring entrepreneurs.',
		time: '18:00',
		agenda: [
			{
				time: '6:00 PM',
				description: 'Panelist introductions & startup stories',
			},
			{
				time: '6:30 PM',
				description: 'From idea to funding: the first 18 months',
			},
			{ time: '7:15 PM', description: 'Audience Q&A with founders' },
			{
				time: '8:00 PM',
				description: 'Closing thoughts & resource sharing',
			},
		],
		hosts: [
			{
				id: 'demo-2',
				name: 'Demo Alumni',
				role: 'Event Organiser',
				avatar: null,
			},
		],
		speakers: [
			{
				id: 'host-f1',
				name: 'Kunal Bhatia',
				role: 'Co-Founder, EdTech Startup',
				avatar: null,
			},
			{
				id: 'host-f2',
				name: 'Shreya Das',
				role: 'CEO, HealthTech Venture',
				avatar: null,
			},
		],
	},
	{
		_id: 'my-evt-4',
		title: 'Women in Engineering: Breaking Barriers',
		banner: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=800',
		date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
		mode: 'Offline',
		location: 'Seminar Hall B, SKFGI Campus',
		registeredCount: 0,
		totalCapacity: 80,
		maxCapacity: 80,
		status: 'pending',
		meetingLink: null,
		creatorId: 'demo-2',
		about: 'An empowering evening of networking and inspiration for women in STEM fields. Hear from accomplished female alumni about navigating challenges in male-dominated industries, building confidence, and creating impact. Open to all genders.',
		time: '17:00',
		agenda: [
			{ time: '5:00 PM', description: 'Welcome & icebreaker session' },
			{
				time: '5:30 PM',
				description: 'Fireside chat: Women leaders in tech',
			},
			{
				time: '6:30 PM',
				description: 'Panel: Navigating workplace challenges',
			},
			{ time: '7:30 PM', description: 'Open networking & closing' },
		],
		hosts: [
			{
				id: 'demo-2',
				name: 'Demo Alumni',
				role: 'Event Organiser',
				avatar: null,
			},
			{
				id: 'u13',
				name: 'Anjali Singh',
				role: 'Frontend Dev at Razorpay',
				avatar: null,
			},
		],
		speakers: [
			{
				id: 'u15',
				name: 'Kavita Reddy',
				role: 'Java Dev at TCS',
				avatar: null,
			},
			{
				id: 'host-f3',
				name: 'Meghna Roy',
				role: 'Engineering Manager at Wipro',
				avatar: null,
			},
		],
	},
];

// export function fetchMyEvents() {
// 	return new Promise((resolve) =>
// 		setTimeout(() => resolve([...MOCK_MY_EVENTS]), 400),
// 	);
// }

/**
 * Returns a Set of all IDs (both id and _id fields) from MOCK_MY_EVENTS.
 * Used by EventDetailsPage to determine if an event belongs to "My Events".
 */
// export function fetchMyEventsIdSet() {
// 	return new Promise((resolve) =>
// 		setTimeout(() => {
// 			const ids = new Set();
// 			// Include IDs from My Events (creator's own events)
// 			for (const e of MOCK_MY_EVENTS) {
// 				if (e._id) ids.add(e._id);
// 				if (e.id) ids.add(e.id);
// 			}
// 			resolve(ids);
// 		}, 50),
// 	);
// }

// ── Event mutation mocks ────────────────────────────────────────────

// export function updateEvent(eventId, data) {
// 	// Update in MOCK_MY_EVENTS
// 	const myIdx = MOCK_MY_EVENTS.findIndex(
// 		(e) => e._id === eventId || e.id === eventId,
// 	);
// 	if (myIdx !== -1) Object.assign(MOCK_MY_EVENTS[myIdx], data);
// 	// Update in MOCK_EVENTS
// 	const evtIdx = MOCK_EVENTS.findIndex(
// 		(e) => e.id === eventId || e._id === eventId,
// 	);
// 	if (evtIdx !== -1) Object.assign(MOCK_EVENTS[evtIdx], data);
// 	return new Promise((resolve) =>
// 		setTimeout(() => resolve({ success: true }), 500),
// 	);
// }

// export function goLiveEvent(eventId, meetingLink) {
// 	const myIdx = MOCK_MY_EVENTS.findIndex(
// 		(e) => e._id === eventId || e.id === eventId,
// 	);
// 	if (myIdx !== -1) {
// 		MOCK_MY_EVENTS[myIdx].status = 'live';
// 		if (meetingLink) MOCK_MY_EVENTS[myIdx].meetingLink = meetingLink;
// 	}
// 	const evtIdx = MOCK_EVENTS.findIndex(
// 		(e) => e.id === eventId || e._id === eventId,
// 	);
// 	if (evtIdx !== -1) {
// 		MOCK_EVENTS[evtIdx].status = 'live';
// 		if (meetingLink) MOCK_EVENTS[evtIdx].meetingLink = meetingLink;
// 	}
// 	return new Promise((resolve) =>
// 		setTimeout(() => resolve({ success: true, status: 'live' }), 500),
// 	);
// }

// export function deleteEvent(eventId) {
// 	const myIdx = MOCK_MY_EVENTS.findIndex(
// 		(e) => e._id === eventId || e.id === eventId,
// 	);
// 	if (myIdx !== -1) MOCK_MY_EVENTS.splice(myIdx, 1);
// 	const evtIdx = MOCK_EVENTS.findIndex(
// 		(e) => e.id === eventId || e._id === eventId,
// 	);
// 	if (evtIdx !== -1) MOCK_EVENTS.splice(evtIdx, 1);
// 	return new Promise((resolve) =>
// 		setTimeout(() => resolve({ success: true }), 400),
// 	);
// }

// ── Connection respond (PATCH /api/connections/respond) ───────────
// export function respondToConnection(_payload) {
// 	return new Promise((resolve) =>
// 		setTimeout(() => resolve({ success: true }), 300),
// 	);
// }

// ── Saved posts (GET /api/posts/saved) ────────────────────────────
const MOCK_SAVED_POSTS = [
	{
		id: 101,
		userId: 'u1',
		isSaved: true,
		user: {
			name: 'Aisha Patel',
			bio: "Software Engineer @ Google | Alumni '20",
			avatar: null,
			isFollowed: true,
		},
		content:
			'5 things I wish I knew before my first software engineering interview. Thread 🧵',
		image: null,
		likes: 312,
		comments: 67,
		createdAt: '3d ago',
	},
	{
		id: 102,
		userId: 'u3',
		isSaved: true,
		user: {
			name: 'Priya Nair',
			bio: "Product Manager @ Flipkart | Alumni '18",
			avatar: null,
			isFollowed: true,
		},
		content:
			"Hosting a virtual career guidance session this Friday at 5 PM. Register via the Events section! Don't miss out.",
		image: null,
		likes: 203,
		comments: 45,
		createdAt: '6h ago',
	},
	{
		id: 103,
		userId: 'u5',
		isSaved: true,
		user: {
			name: 'Deepa Krishnan',
			bio: "Data Scientist @ Amazon | Alumni '17",
			avatar: null,
			isFollowed: true,
		},
		content:
			'Pro tip: build projects, not just courses. Kaggle, open source, and personal datasets speak louder than certifications.',
		image: null,
		likes: 445,
		comments: 112,
		createdAt: '1d ago',
	},
	{
		id: 104,
		userId: 'u7',
		isSaved: true,
		user: {
			name: 'Sneha Kapoor',
			bio: "UX Designer @ Adobe | Alumni '21",
			avatar: null,
			isFollowed: false,
		},
		content:
			'Just published my UI case study on redesigning the alumni network experience. Link in comments!',
		image: null,
		likes: 189,
		comments: 34,
		createdAt: '2d ago',
	},
	{
		id: 105,
		userId: 'u9',
		isSaved: true,
		user: {
			name: 'Meera Iyer',
			bio: "Full-Stack Dev @ Zomato | Alumni '19",
			avatar: null,
			isFollowed: false,
		},
		content:
			'Compiled a list of the best open-source projects to contribute to as a student. Great for resumes and learning!',
		image: null,
		likes: 276,
		comments: 58,
		createdAt: '4d ago',
	},
];

// export function fetchSavedPosts() {
// 	return new Promise((resolve) =>
// 		setTimeout(() => resolve([...MOCK_SAVED_POSTS]), 350),
// 	);
// }

// ── Terms & Conditions API ─────────────────────────────────────────

/**
 * GET /api/users/me
 * Returns the stored user with terms fields merged in.
 */
// export function fetchCurrentUser() {
// 	return new Promise((resolve) => {
// 		setTimeout(() => {
// 			const stored = localStorage.getItem('asc_user');
// 			const user = stored ? JSON.parse(stored) : {};
// 			resolve({
// 				...user,
// 				hasAcceptedTerms:
// 					localStorage.getItem('asc_terms_accepted') === 'true',
// 				firstLoginAt:
// 					localStorage.getItem('asc_first_login_at') || null,
// 			});
// 		}, 200);
// 	});
// }

/**
 * PATCH /api/users/accept-terms
 * Sets hasAcceptedTerms = true and records firstLoginAt ONLY if not already set.
 */
// export function fetchPosts() {
// 	return new Promise((resolve) =>
// 		setTimeout(() => resolve(MOCKS['/posts'] || []), 400),
// 	);
// }

// export function createPost(_payload) {
// 	return new Promise((resolve) =>
// 		setTimeout(
// 			() =>
// 				resolve({
// 					success: true,
// 					id: `post-new-${Date.now()}`,
// 					message: 'Post created successfully',
// 				}),
// 			600,
// 		),
// 	);
// }

// export function likePost(_postId) {
// 	return new Promise((resolve) =>
// 		setTimeout(() => resolve({ success: true, liked: true }), 200),
// 	);
// }

// export function savePost(_postId) {
// 	return new Promise((resolve) =>
// 		setTimeout(() => resolve({ success: true, saved: true }), 200),
// 	);
// }

// export function deletePost(_postId) {
// 	return new Promise((resolve) =>
// 		setTimeout(() => resolve({ success: true }), 300),
// 	);
// }

// ── Settings API stubs ────────────────────────────────────────────

// export function fetchBlockedUsers() {
// 	return new Promise((resolve) => setTimeout(() => resolve([]), 200));
// }

// export function unblockUser(_userId) {
// 	return new Promise((resolve) =>
// 		setTimeout(() => resolve({ success: true }), 200),
// 	);
// }

// export function fetchActivityLikes() {
// 	return new Promise((resolve) => setTimeout(() => resolve([]), 300));
// }

// export function fetchActivityComments() {
// 	return new Promise((resolve) => setTimeout(() => resolve([]), 300));
// }

// export function fetchActivityTags() {
// 	return new Promise((resolve) => setTimeout(() => resolve([]), 300));
// }

// export function fetchActivityPosts() {
// 	return new Promise((resolve) => setTimeout(() => resolve([]), 300));
// }

// export function acceptTerms() {
// 	return new Promise((resolve) => {
// 		setTimeout(() => {
// 			localStorage.setItem('asc_terms_accepted', 'true');
// 			const existingFirstLogin =
// 				localStorage.getItem('asc_first_login_at');
// 			if (!existingFirstLogin) {
// 				localStorage.setItem(
// 					'asc_first_login_at',
// 					new Date().toISOString(),
// 				);
// 			}
// 			resolve({
// 				success: true,
// 				hasAcceptedTerms: true,
// 				firstLoginAt:
// 					existingFirstLogin ||
// 					localStorage.getItem('asc_first_login_at'),
// 			});
// 		}, 400);
// 	});
// }
