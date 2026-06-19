import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function DemoSetup({ role }) {
	const navigate = useNavigate();

	useEffect(() => {
		// 1. Clear any existing session variables
		sessionStorage.removeItem('token');
		sessionStorage.removeItem('user');
		sessionStorage.removeItem('demo_mode');
		sessionStorage.removeItem('demo_token');
		sessionStorage.removeItem('demo_user');

		// 2. Mock User Data matching authService.js definitions
		const studentUser = {
			id: 'u_demo_student',
			uniqueId: 'STU-DEMO-001',
			role: 'student',
			name: 'Demo Student',
			email: 'demo.student@aurevia.com',
			status: 'active',
			avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&h=150&fit=crop',
			hasAcceptedTerms: true, // Set to true to bypass terms modal
			firstLoginAt: new Date().toISOString(),
			warningCount: 0,
			suspendedUntil: null,
			blockedUntil: null,
			isBanned: false,
			isDeleted: false
		};

		const alumniUser = {
			id: 'u_demo_alumni',
			uniqueId: 'ALU-DEMO-001',
			role: 'alumni',
			name: 'Demo Alumni',
			email: 'demo.alumni@aurevia.com',
			status: 'active',
			avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop',
			hasAcceptedTerms: true,
			firstLoginAt: new Date().toISOString(),
			warningCount: 0,
			suspendedUntil: null,
			blockedUntil: null,
			isBanned: false,
			isDeleted: false
		};

		const selectedUser = role === 'student' ? studentUser : alumniUser;
		const mockToken = `mock-jwt-${role}-${selectedUser.id}`;

		// 3. Write directly to storage to bypass authentication API lag
		sessionStorage.setItem('demoMode', role);
		sessionStorage.setItem('token', mockToken);
		sessionStorage.setItem('user', JSON.stringify(selectedUser));

		// 4. Immediately redirect to student/alumni dashboard
		navigate('/dashboard', { replace: true });
	}, [role, navigate]);

	return null; // Return null as redirection happens instantaneously on mount
}
