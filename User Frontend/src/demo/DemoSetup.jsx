import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function DemoSetup({ role }) {
	const navigate = useNavigate();

	useEffect(() => {
		// Clear existing session variables on mount
		sessionStorage.removeItem('token');
		sessionStorage.removeItem('user');
		sessionStorage.removeItem('demo_mode');
		sessionStorage.removeItem('demo_token');
		sessionStorage.removeItem('demo_user');
		sessionStorage.removeItem('demoMode');
		sessionStorage.removeItem('demo_modal_shown');
	}, []);

	const handleGotIt = () => {
		// Mock User Data matching authService.js definitions
		const studentUser = {
			id: 'u_student_1',
			uniqueId: 'STU-2024-999',
			role: 'student',
			name: 'Demo Student 1',
			email: 'student@aurevia.com',
			status: 'active',
			avatar: 'https://i.pravatar.cc/150?u=alex',
			hasAcceptedTerms: true, // Set to true to bypass terms modal
			firstLoginAt: new Date().toISOString(),
			warningCount: 0,
			suspendedUntil: null,
			blockedUntil: null,
			isBanned: false,
			isDeleted: false
		};

		const alumniUser = {
			id: 'u_alumni_1',
			uniqueId: 'ALU-2019-999',
			role: 'alumni',
			name: 'Demo Alumni 1',
			email: 'alumni@aurevia.com',
			status: 'active',
			avatar: 'https://i.pravatar.cc/150?u=sarah',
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

		// Write directly to storage to bypass authentication API lag
		sessionStorage.setItem('demoMode', role);
		sessionStorage.setItem('token', mockToken);
		sessionStorage.setItem('user', JSON.stringify(selectedUser));
		sessionStorage.setItem('demo_modal_shown', 'true');

		// Redirect to student/alumni dashboard
		navigate('/dashboard', { replace: true });
	};

	return (
		<div className="fixed inset-0 bg-[#020617] z-9999 flex items-center justify-center p-4 select-none font-sans">
			<div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full bg-cyan-500/5 blur-[120px] pointer-events-none" />
			<div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-[400px] h-[400px] rounded-full bg-indigo-500/5 blur-[120px] pointer-events-none" />
			
			<div className="relative w-full max-w-md bg-white/5 border border-white/10 backdrop-blur-2xl rounded-3xl shadow-[0_0_50px_rgba(59,130,246,0.15)] p-8 text-center animate-in fade-in zoom-in-95 duration-300">
				<div className="w-14 h-14 rounded-full bg-cyan-500/10 text-cyan-400 flex items-center justify-center mx-auto mb-4 border border-cyan-500/20 shadow-[0_0_15px_rgba(6,182,212,0.15)]">
					<span className="text-2xl animate-pulse">✨</span>
				</div>
				<h3 className="text-xl font-bold text-white mb-4">
					Demo Mode Active | You are viewing static preview data.
				</h3>
				<p className="text-sm text-slate-300 mb-6 leading-relaxed font-medium">
					All actions and data changes are isolated and disabled.
				</p>
				<button
					onClick={handleGotIt}
					className="w-full py-3 rounded-2xl bg-linear-to-r from-cyan-500 via-blue-500 to-indigo-500 hover:from-cyan-600 hover:to-indigo-650 text-white font-bold text-sm shadow-lg active:scale-95 transition-all cursor-pointer border border-cyan-500/20"
				>
					Got It
				</button>
			</div>
		</div>
	);
}
