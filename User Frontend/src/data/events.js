export const events = [
	{
		id: 'evt-1',
		creatorId: 'u_alumni_1',
		title: 'AI & PM: Navigating the Product Management Path in 2026',
		banner: 'https://images.pexels.com/photos/8566472/pexels-photo-8566472.jpeg',
		about: 'A comprehensive panel discussion on how AI is shaping the future of product management. Learn about the skills required to stay ahead, PRD writing with LLMs, and metrics-driven decision making.',
		date: '2026-06-14',
		time: '07:00 PM – 9:45 PM',
		mode: 'Online',
		location: 'Online',
		capacity: 100,
		registeredUsers: Array.from({ length: 45 }, (_, i) => `student_${i + 1}`),
		hosts: [
			{
				id: 'u_alumni_1',
				name: 'Dr. Sarah Chen',
				role: 'Director of Product at Google',
				avatar: null
			}
		],
		speakers: [
			{
				id: 'sp-1',
				name: 'Deepa Krishnan',
				role: 'Senior PM at Amazon',
				avatar: null
			}
		],
		status: 'approved',
		meetingLink: 'https://meet.google.com/abc-defg-hij',
		agenda: [
			{ time: '04:00 PM', description: 'Welcome & introductions' },
			{ time: '04:10 PM', description: 'AI PM Career Path overview' },
			{ time: '04:40 PM', description: 'Q&A session with audience' },
			{ time: '05:20 PM', description: 'Closing remarks' }
		],
		createdAt: '2026-06-13T10:00:00.000Z'
	},
	{
		id: 'evt-2',
		creatorId: 'u_alumni_1',
		title: 'Hackathon Kickoff: Build for Impact SKFGI',
		banner: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=800&q=80',
		about: 'A 24-hour hackathon where student teams tackle real-world social problems with tech solutions. Alumni mentors will be available to guide groups through coding and pitching.',
		date: '2026-06-15',
		time: '09:00 AM – 09:00 AM (next day)',
		mode: 'Offline',
		location: 'Innovation Hub, Block C, SKFGI Campus',
		capacity: 120,
		registeredUsers: Array.from({ length: 88 }, (_, i) => `student_${i + 1}`),
		hosts: [
			{
				id: 'u_alumni_1',
				name: 'Dr. Sarah Chen',
				role: 'Director of Product at Google',
				avatar: null
			}
		],
		speakers: [],
		status: 'approved',
		meetingLink: null,
		agenda: [
			{ time: '09:00 AM', description: 'Opening ceremony & problem statement reveal' },
			{ time: '09:30 AM', description: 'Hacking begins' },
			{ time: '06:00 PM', description: 'Mid-way check-in with mentors' }
		],
		createdAt: '2026-06-14T09:00:00.000Z'
	},
	{
		id: 'evt-3',
		creatorId: 'u1',
		title: 'Alumni Career Fair 2026',
		banner: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=800&q=80',
		about: 'Connect with over 40 companies hiring from our alumni network. Bring your resume, explore internship opportunities, and network with hiring managers in person.',
		date: '2026-06-20',
		time: '10:00 AM – 04:00 PM',
		mode: 'Offline',
		location: 'Main Auditorium, SKFGI Campus',
		capacity: 300,
		registeredUsers: Array.from({ length: 299 }, (_, i) => `student_${i + 1}`),
		hosts: [
			{
				id: 'u1',
				name: 'Aisha Patel',
				role: 'Software Engineer at Google',
				avatar: null
			}
		],
		speakers: [],
		status: 'approved',
		meetingLink: null,
		agenda: [
			{ time: '10:00 AM', description: 'Registration & welcome' },
			{ time: '11:00 AM', description: 'Company booths open' },
			{ time: '01:00 PM', description: 'Lunch & networking' },
			{ time: '02:00 PM', description: 'Panel: Navigating your first job' }
		],
		createdAt: '2026-06-10T08:00:00.000Z'
	},
	{
		id: 'evt-4',
		creatorId: 'u7',
		title: 'Tech Talk: AI in Healthcare Diagnostics',
		banner: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=800&q=80',
		about: 'Exploring how artificial intelligence is transforming diagnostics, drug discovery, and patient care. Featuring speakers from top research labs and healthcare startups.',
		date: '2026-06-05',
		time: '05:00 PM – 07:00 PM',
		mode: 'Online',
		location: 'Online',
		capacity: 150,
		registeredUsers: Array.from({ length: 150 }, (_, i) => `student_${i + 1}`),
		hosts: [
			{
				id: 'u7',
				name: 'Sneha Kapoor',
				role: 'UX Designer at Adobe',
				avatar: null
			}
		],
		speakers: [
			{
				id: 'sp-2',
				name: 'Dr. Sarah Chen',
				role: 'Director of Product at Google',
				avatar: null
			}
		],
		status: 'approved',
		meetingLink: 'https://meet.google.com/xyz-pdqr-lmn',
		agenda: [],
		createdAt: '2026-06-01T08:00:00.000Z'
	},
	{
		id: 'evt-5',
		creatorId: 'u_alumni_1',
		title: 'Resume & LinkedIn Masterclass',
		banner: 'https://images.unsplash.com/photo-1586281380349-632531db7ed4?auto=format&fit=crop&w=800&q=80',
		about: 'A hands-on workshop to craft a compelling resume and a standout LinkedIn profile. Tailored for final-year students and recent graduates entering the job market.',
		date: '2026-06-07',
		time: '03:00 PM – 05:00 PM',
		mode: 'Online',
		location: 'Online',
		capacity: 200,
		registeredUsers: Array.from({ length: 65 }, (_, i) => `student_${i + 1}`),
		hosts: [
			{
				id: 'u_alumni_1',
				name: 'Dr. Sarah Chen',
				role: 'Director of Product at Google',
				avatar: null
			}
		],
		speakers: [],
		status: 'approved',
		meetingLink: 'https://meet.google.com/abc-xyz-123',
		agenda: [],
		createdAt: '2026-06-03T09:00:00.000Z'
	},
	{
		id: 'pending-evt-1',
		creatorId: 'u_alumni_1',
		title: 'Blockchain & Web3 Workshop',
		banner: 'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&w=800&q=80',
		about: 'An in-depth hands-on workshop exploring the fundamentals of blockchain technology, smart contracts, and the Web3 ecosystem. Attendees will build a basic decentralized app (dApp) from scratch.',
		date: '2026-06-09',
		time: '11:45 AM – 02:00 PM',
		mode: 'Online',
		location: 'Online',
		capacity: 120,
		registeredUsers: [],
		hosts: [
			{
				id: 'u_alumni_1',
				name: 'Dr. Sarah Chen',
				role: 'Director of Product at Google',
				avatar: null
			}
		],
		speakers: [
			{
				id: 'sp-blk-1',
				name: 'Riya Deshmukh',
				role: 'Web3 Architect at Polygon',
				avatar: null
			}
		],
		status: 'approved',
		meetingLink: 'https://meet.google.com/abc-defg-hij',
		agenda: [
			{ time: '11:00 AM', description: 'Introduction to blockchain' },
			{ time: '11:45 AM', description: 'Smart contracts deep dive' }
		],
		createdAt: '2026-06-05T09:00:00.000Z'
	}
];
