import bcrypt from 'bcryptjs';
import User from '../models/User.js';

const mockUsersData = [
	{ userId: 'u_student_1', name: 'Alex Rivera', email: 'student@aurevia.com', role: 'student', batch: '2022-2026', hasAcceptedTerms: false, firstLoginAt: null },
	{ userId: 'u_alumni_1', name: 'Dr. Sarah Chen', email: 'alumni@aurevia.com', role: 'alumni', batch: '2015-2019', hasAcceptedTerms: false, firstLoginAt: null },
	{ userId: '1', name: 'Sarah Jenkins', email: 'alumni@university.edu', role: 'alumni', batch: '2015-2019', hasAcceptedTerms: false, firstLoginAt: null },
	{ userId: '2', name: 'John Student', email: 'student@university.edu', role: 'student', batch: '2020-2024', hasAcceptedTerms: false, firstLoginAt: null },
	
	// Pre-accepted users for beautiful chart data in the dashboard
	{ userId: '101', name: 'Sarah Jenkins', email: 'jenkins@aurevia.com', role: 'alumni', batch: '2015-2019', hasAcceptedTerms: true, daysAgo: 6 },
	{ userId: '102', name: 'Elena Rodriguez', email: 'elena@university.edu', role: 'alumni', batch: '2019-2023', hasAcceptedTerms: true, daysAgo: 5 },
	{ userId: '103', name: 'David Chen', email: 'david@university.edu', role: 'alumni', batch: '2021-2025', hasAcceptedTerms: true, daysAgo: 5 },
	{ userId: '104', name: 'Marcus Thorne', email: 'marcus@university.edu', role: 'alumni', batch: '2015-2019', hasAcceptedTerms: true, daysAgo: 4 },
	{ userId: '105', name: 'Aisha Khan', email: 'aisha@university.edu', role: 'alumni', batch: '2012-2016', hasAcceptedTerms: true, daysAgo: 4 },
	{ userId: '106', name: 'Alex Rivera', email: 'alex.alumni@university.edu', role: 'alumni', batch: '2018-2022', hasAcceptedTerms: true, daysAgo: 3 },
	{ userId: '107', name: 'Tom Wilson', email: 'tom@university.edu', role: 'alumni', batch: '2016-2020', hasAcceptedTerms: true, daysAgo: 3 },
	{ userId: '108', name: 'Lisa Wang', email: 'lisa@university.edu', role: 'alumni', batch: '2017-2021', hasAcceptedTerms: true, daysAgo: 2 },
	{ userId: '109', name: 'Kevin Park', email: 'kevin@university.edu', role: 'alumni', batch: '2014-2018', hasAcceptedTerms: true, daysAgo: 2 },
	{ userId: '110', name: 'Sophie Miller', email: 'sophie@university.edu', role: 'alumni', batch: '2016-2020', hasAcceptedTerms: true, daysAgo: 1 },
	
	{ userId: '201', name: 'John Smith', email: 'john.smith@university.edu', role: 'student', batch: '2022-2026', hasAcceptedTerms: true, daysAgo: 6 },
	{ userId: '202', name: 'Priya Sharma', email: 'priya@university.edu', role: 'student', batch: '2021-2025', hasAcceptedTerms: true, daysAgo: 5 },
	{ userId: '203', name: 'Rahul Verma', email: 'rahul@university.edu', role: 'student', batch: '2020-2024', hasAcceptedTerms: true, daysAgo: 4 },
	{ userId: '204', name: 'Ananya Das', email: 'ananya@university.edu', role: 'student', batch: '2021-2025', hasAcceptedTerms: true, daysAgo: 3 },
	{ userId: '205', name: 'Vikram Singh', email: 'vikram@university.edu', role: 'student', batch: '2023-2027', hasAcceptedTerms: true, daysAgo: 2 },
	{ userId: '206', name: 'Sneha Kapoor', email: 'sneha@university.edu', role: 'student', batch: '2021-2025', hasAcceptedTerms: true, daysAgo: 1 },
	{ userId: '207', name: 'Arjun Mehta', email: 'arjun@university.edu', role: 'student', batch: '2020-2024', hasAcceptedTerms: true, daysAgo: 0 },
	{ userId: '208', name: 'Ishita Roy', email: 'ishita@university.edu', role: 'student', batch: '2023-2027', hasAcceptedTerms: false, firstLoginAt: null },
	{ userId: '209', name: 'Karan Malhotra', email: 'karan@university.edu', role: 'student', batch: '2021-2025', hasAcceptedTerms: false, firstLoginAt: null },
	{ userId: '210', name: 'Megha Gupta', email: 'megha@university.edu', role: 'student', batch: '2020-2024', hasAcceptedTerms: false, firstLoginAt: null },

	{ userId: 'u1', name: 'Aisha Patel', email: 'aisha.patel@aurevia.com', role: 'alumni', batch: '2016-2020', hasAcceptedTerms: true, daysAgo: 6 },
	{ userId: 'u2', name: 'Rahul Sharma', email: 'rahul.sharma@aurevia.com', role: 'student', batch: '2022-2026', hasAcceptedTerms: true, daysAgo: 4 },
	{ userId: 'u3', name: 'Priya Nair', email: 'priya.nair@aurevia.com', role: 'alumni', batch: '2014-2018', hasAcceptedTerms: true, daysAgo: 2 },
	{ userId: 'u4', name: 'Karthik Menon', email: 'karthik.menon@aurevia.com', role: 'alumni', batch: '2012-2016', hasAcceptedTerms: true, daysAgo: 1 },
	{ userId: 'u5', name: 'Deepa Krishnan', email: 'deepa.k@aurevia.com', role: 'alumni', batch: '2013-2017', hasAcceptedTerms: false, firstLoginAt: null }
];

export const seedDatabase = async () => {
	try {
		console.log('🌱 Starting DB seeding check...');
		
		// 1. Seed Users (Students & Alumni)
		const userCount = await User.countDocuments({ role: { $in: ['student', 'alumni'] } });
		if (userCount === 0) {
			console.log('🌱 Seeding mock students & alumni...');
			const seededUsers = mockUsersData.map(u => {
				const copy = { ...u };
				if (copy.hasAcceptedTerms && copy.daysAgo !== undefined) {
					// Calculate custom timestamp for growth logs
					const date = new Date();
					date.setDate(date.getDate() - copy.daysAgo);
					copy.firstLoginAt = date;
					delete copy.daysAgo;
				}
				return copy;
			});
			await User.insertMany(seededUsers);
			console.log(`✅ Seeded ${seededUsers.length} users successfully!`);
		} else {
			console.log('✅ Users already present in database. Skipping user seed.');
		}

		// 2. Seed default Administrator
		const adminCount = await User.countDocuments({ role: 'admin' });
		if (adminCount === 0) {
			console.log('🌱 Seeding default administrator account...');
			const hashedPassword = await bcrypt.hash('admin123', 10);
			const defaultAdmin = new User({
				userId: 'admin',
				name: 'System Admin',
				email: 'admin@aurevia.com',
				role: 'admin',
				password: hashedPassword,
				hasAcceptedTerms: true,
				firstLoginAt: new Date(),
			});
			await defaultAdmin.save();
			console.log('✅ Default Admin seeded successfully: admin@aurevia.com / admin123');
		} else {
			console.log('✅ Admin already present in database. Skipping admin seed.');
		}
	} catch (error) {
		console.error('❌ Error seeding database:', error.message);
	}
};
