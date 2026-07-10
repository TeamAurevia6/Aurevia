import { connections } from "mongoose";

export const mockAlumni = [
	{
		id: 'u_alumni_1',
		userId: 'u_alumni_1',
		uniqueId: 'ALU-2019-999',
		role: 'alumni',
		name: 'Demo Alumni 1',
		email: 'alumni@aurevia.com',
		profileImage: 'https://i.pravatar.cc/150?u=sarah',
		coverImage:
			'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=800&fit=crop',
		bio: 'Research Lead | AI Ethics',
		designation: 'Research Lead at DeepMind',
		department: 'Computer Science and Engineering',
		batch: '2015-2019',
		company: 'DeepMind',
		location: 'London, UK',
		skills: ['AI Ethics', 'Machine Learning', 'Research', 'Python'],
		connections: ['2', '201', '202', '101'],
		blockedUsers: [],
		experiences: [
			{
				role: 'Research Lead',
				company: 'DeepMind',
				duration: '2021 - Present',
				description: 'Working in the domain of expertise.',
			},
		],
		features: [],
		isOnline: true,
		status: 'active',
		hasAcceptedTerms: false,
		firstLoginAt: null,
	},
	{
		id: '1',
		userId: '1',
		uniqueId: 'ALU-2019-042',
		role: 'alumni',
		name: 'Demo Alumni 2',
		email: 'alumni@university.edu',
		profileImage:
			'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop',
		coverImage:
			'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=800&fit=crop',
		bio: 'Senior Software Engineer @ Google | SKFGI Alumni',
		designation: 'Senior Software Engineer @ Google',
		department: 'Computer Science and Engineering',
		batch: '2015-2019',
		company: 'Google',
		location: 'California, USA',
		skills: ['React', 'Node.js', 'Go', 'TypeScript', 'System Design'],
		connections: ['2', '201'],
		blockedUsers: [],
		experiences: [
			{
				role: 'Senior Software Engineer',
				company: 'Google',
				duration: '2022 - Present',
				description:
					'Leading frontend infrastructure design and scaling services.',
			},
		],
		features: [],
		isOnline: true,
		status: 'active',
		hasAcceptedTerms: false,
		firstLoginAt: null,
	},
];
export default mockAlumni;
