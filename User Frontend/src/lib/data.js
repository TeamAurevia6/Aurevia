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
