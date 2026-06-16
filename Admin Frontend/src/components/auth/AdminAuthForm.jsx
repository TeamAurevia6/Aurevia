import { useState } from 'react';
import { Mail, Lock, User, Key, Eye, EyeOff, ShieldCheck, ArrowRight, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

export default function AdminAuthForm() {
	const [mode, setMode] = useState('login'); // login or register
	const [showPassword, setShowPassword] = useState(false);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState(null);
	const navigate = useNavigate();

	// Fields
	const [name, setName] = useState('');
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [secretKey, setSecretKey] = useState('');

	const handleModeSwitch = (newMode) => {
		setMode(newMode);
		setError(null);
		setName('');
		setEmail('');
		setPassword('');
		setSecretKey('');
	};

	const handleSubmit = async (e) => {
		e.preventDefault();
		setError(null);
		setLoading(true);

		try {
			if (mode === 'login') {
				const response = await api.post('/admin/login', { email, password });
				if (response.data && response.data.token) {
					localStorage.setItem('admin_token', response.data.token);
					localStorage.setItem('admin_user', JSON.stringify(response.data.user));
					
					// Redirect after login
					const redirectUrl = sessionStorage.getItem('adminRedirectAfterLogin') || '/admin/dashboard';
					sessionStorage.removeItem('adminRedirectAfterLogin');
					navigate(redirectUrl);
				}
			} else {
				const response = await api.post('/admin/register', { name, email, password, secretKey });
				if (response.data && response.data.token) {
					localStorage.setItem('admin_token', response.data.token);
					localStorage.setItem('admin_user', JSON.stringify(response.data.user));
					navigate('/admin/dashboard');
				}
			}
		} catch (err) {
			console.error('Admin authentication failure:', err);
			const errMsg = err?.response?.data?.message || 'Authentication failed. Please check your credentials and try again.';
			setError(errMsg);
		} finally {
			setLoading(false);
		}
	};

	return (
		<div className="w-full max-w-md p-8 rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl shadow-[0_0_50px_rgba(168,85,247,0.15)] relative overflow-hidden group select-none">
			{/* Soft background glows */}
			<div className="absolute -top-24 -left-24 size-48 rounded-full bg-purple-500/10 blur-3xl group-hover:scale-150 transition-transform duration-1000 pointer-events-none" />
			<div className="absolute -bottom-24 -right-24 size-48 rounded-full bg-blue-500/10 blur-3xl group-hover:scale-150 transition-transform duration-1000 pointer-events-none" />

			{/* Branding Header */}
			<div className="flex flex-col items-center mb-8">
				<div className="flex items-center justify-center size-14 rounded-2xl bg-gradient-to-tr from-purple-500 to-indigo-500 shadow-[0_0_30px_rgba(168,85,247,0.4)] text-white mb-4">
					<ShieldCheck className="size-8 animate-pulse" />
				</div>
				<h1 className="text-2xl font-bold tracking-tight text-white text-center">Aurevia Admin Panel</h1>
				<p className="text-xs text-slate-400 mt-1">Manage network analytics, user status and moderations</p>
			</div>

			{/* Custom Segmented Tabs Slider */}
			<div className="flex bg-[#0f172a]/80 p-1.5 rounded-2xl border border-white/5 mb-6">
				<button
					type="button"
					onClick={() => handleModeSwitch('login')}
					className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all duration-300 cursor-pointer ${
						mode === 'login'
							? 'bg-purple-500/20 text-white border border-purple-500/25 shadow-[0_4px_15px_rgba(168,85,247,0.1)]'
							: 'text-slate-400 hover:text-slate-200'
					}`}
				>
					Sign In
				</button>
				<button
					type="button"
					onClick={() => handleModeSwitch('register')}
					className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all duration-300 cursor-pointer ${
						mode === 'register'
							? 'bg-purple-500/20 text-white border border-purple-500/25 shadow-[0_4px_15px_rgba(168,85,247,0.1)]'
							: 'text-slate-400 hover:text-slate-200'
					}`}
				>
					Create Account
				</button>
			</div>

			{/* Error Box */}
			{error && (
				<div className="flex items-start gap-2.5 p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs mb-6 animate-shake">
					<AlertCircle className="size-4 shrink-0 mt-0.5" />
					<span className="leading-relaxed font-semibold">{error}</span>
				</div>
			)}

			{/* Form */}
			<form onSubmit={handleSubmit} className="space-y-4">
				{/* Full Name for registration */}
				{mode === 'register' && (
					<div>
						<label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5 pl-1">Name</label>
						<div className="relative">
							<User className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
							<input
								type="text"
								required
								value={name}
								onChange={(e) => setName(e.target.value)}
								placeholder="Enter your name"
								className="w-full rounded-xl border border-white/10 bg-[#0f172a]/50 text-white placeholder:text-slate-500 pl-10 pr-4 py-3 text-sm focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500/20 transition-all"
							/>
						</div>
					</div>
				)}

				{/* Email */}
				<div>
					<label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5 pl-1">Email Address</label>
					<div className="relative">
						<Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
						<input
							type="email"
							required
							value={email}
							onChange={(e) => setEmail(e.target.value)}
							placeholder="admin@aurevia.com"
							className="w-full rounded-xl border border-white/10 bg-[#0f172a]/50 text-white placeholder:text-slate-500 pl-10 pr-4 py-3 text-sm focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500/20 transition-all"
						/>
					</div>
				</div>

				{/* Password */}
				<div>
					<label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5 pl-1">Password</label>
					<div className="relative">
						<Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
						<input
							type={showPassword ? 'text' : 'password'}
							required
							value={password}
							onChange={(e) => setPassword(e.target.value)}
							placeholder="••••••••"
							className="w-full rounded-xl border border-white/10 bg-[#0f172a]/50 text-white placeholder:text-slate-500 pl-10 pr-10 py-3 text-sm focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500/20 transition-all"
						/>
						<button
							type="button"
							onClick={() => setShowPassword(!showPassword)}
							className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors cursor-pointer"
						>
							{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
						</button>
					</div>
				</div>

				{/* Secret Key for registration */}
				{mode === 'register' && (
					<div>
						<label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5 pl-1">Admin Secret Key</label>
						<div className="relative">
							<Key className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
							<input
								type="password"
								required
								value={secretKey}
								onChange={(e) => setSecretKey(e.target.value)}
								placeholder="Enter secret activation key"
								className="w-full rounded-xl border border-white/10 bg-[#0f172a]/50 text-white placeholder:text-slate-500 pl-10 pr-4 py-3 text-sm focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500/20 transition-all"
							/>
						</div>
					</div>
				)}

				{/* Action Submit Button */}
				<button
					type="submit"
					disabled={loading}
					className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-linear-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 text-white py-3.5 text-sm font-bold shadow-[0_4px_30px_rgba(168,85,247,0.3)] hover:shadow-[0_4px_35px_rgba(168,85,247,0.4)] active:scale-[0.98] transition-all cursor-pointer disabled:opacity-50 disabled:pointer-events-none mt-6"
				>
					{loading ? (
						<div className="size-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
					) : (
						<>
							{mode === 'login' ? 'Sign In' : 'Register Admin'}
							<ArrowRight className="size-4 shrink-0" />
						</>
					)}
				</button>
			</form>
		</div>
	);
}
