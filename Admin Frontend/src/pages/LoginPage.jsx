import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminAuthForm from '../components/auth/AdminAuthForm';

export default function LoginPage() {
	const navigate = useNavigate();

	useEffect(() => {
		const token = localStorage.getItem('admin_token');
		if (token) {
			navigate('/admin/dashboard');
		}
	}, [navigate]);

	return (
		<div className="relative min-h-screen w-full flex items-center justify-center bg-[#02040a] overflow-hidden px-4">
			
			{/* Dynamic gradient orbs for neon lighting effect */}
			<div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full bg-indigo-500/10 blur-[120px] pointer-events-none" />
			<div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-[400px] h-[400px] rounded-full bg-purple-500/10 blur-[120px] pointer-events-none" />

			{/* Decorative grid lines */}
			<div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none" />

			{/* Form Container with animation */}
			<div className="relative z-10 w-full flex justify-center animate-fade-in">
				<AdminAuthForm />
			</div>
		</div>
	);
}
