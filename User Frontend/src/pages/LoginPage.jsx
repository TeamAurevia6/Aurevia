import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
	Mail,
	Lock,
	ArrowLeft,
	Eye,
	EyeOff,
	AlertCircle,
	Ban,
} from 'lucide-react';
import { mockUsers } from '../lib/mockUsers';

// Temporary mock login function
const login = (token, user) => {
	localStorage.setItem('token', token);
	localStorage.setItem('user', JSON.stringify(user));
};

export default function LoginPage() {
	const navigate = useNavigate();
	const location = useLocation();

	const [showPassword, setShowPassword] = useState(false);
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [error, setError] = useState(null);

	// splash states:
	// playing -> fading -> hidden
	const [splashState, setSplashState] = useState(() => {
		return location.state?.playSplash ? 'playing' : 'hidden';
	});

	const contentVisible = splashState === 'hidden';

	useEffect(() => {
		if (location.state?.playSplash) {
			navigate(location.pathname, {
				replace: true,
				state: { ...location.state, playSplash: false },
			});
		}
	}, [location.pathname, location.state, navigate]);

	const handleVideoEnd = () => {
		setSplashState('fading');

		setTimeout(() => {
			setSplashState('hidden');
		}, 1000);
	};

	const handleSubmit = (e) => {
		e.preventDefault();
		setError(null);

		const isBanned = email.includes('banned');
		const isBlocked = email.includes('blocked');
		const isSuspended = email.includes('suspended');

		if (isBanned) {
			setError({
				type: 'ban',
				message:
					'Your account has been permanently banned due to repeated policy violations.',
				icon: Ban,
			});
			return;
		}

		if (isBlocked) {
			const date = new Date();
			date.setDate(date.getDate() + 7);

			setError({
				type: 'block',
				message: `Your account is temporarily blocked. You can access it again after ${date.toLocaleDateString()}.`,
				icon: AlertCircle,
			});

			return;
		}

		const foundUser = mockUsers.find(
			(user) =>
				user.email.toLowerCase() === email.toLowerCase() &&
				user.password === password
		);

		if (!foundUser) {
			setError({
				type: 'invalid',
				message: 'Invalid email address or password. Please use the developer credentials listed below.',
				icon: AlertCircle,
			});
			return;
		}

		const mockToken = `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.${foundUser.id}`;

		const mockUser = {
			id: foundUser.id,
			name: foundUser.name,
			email: foundUser.email,
			role: foundUser.role,
			avatar: foundUser.avatar,
			designation: foundUser.designation,
			hasAcceptedTerms: foundUser.hasAcceptedTerms,
			firstLoginAt: foundUser.firstLoginAt,
			suspendedUntil: isSuspended || foundUser.suspendedUntil
				? new Date(Date.now() + 86400000 * 3).toISOString()
				: null,
			isBanned: foundUser.isBanned,
			blockedUntil: foundUser.blockedUntil,
		};

		login(mockToken, mockUser);

		navigate('/dashboard');
	};

	return (
		<div className="min-h-screen flex justify-center items-end">
			{/* Splash Video */}
			{splashState !== 'hidden' && (
				<div
					className={`fixed inset-0 z-9999 transition-opacity duration-1000 ${
						splashState === 'fading' ? 'opacity-0' : 'opacity-100'
					}`}
				>
					<video
						autoPlay
						playsInline
						className="h-screen w-screen object-cover"
						onEnded={handleVideoEnd}
					>
						<source src="/Aurevia_animation.mp4" type="video/mp4" />
					</video>
				</div>
			)}

			<div className="relative min-h-screen w-full overflow-hidden bg-linear-to-br from-[#020617] via-[#0f172a] to-[#020617]">
				{/* Logo */}
				<div className="absolute top-4 left-4 sm:top-6 sm:left-6 z-20">
					<Link
						to="/"
						className={`flex items-center gap-2.5 transition-all duration-1000 ease-out ${
							contentVisible
								? 'opacity-100 translate-y-0 scale-100'
								: 'opacity-0 translate-y-3 scale-95'
						}`}
					>
						<img
							src="/Icon.png"
							alt="Aurevia Logo"
							className="h-16 sm:h-20 md:h-24 lg:h-28 w-auto"
						/>

						<img
							src="/Name.png"
							alt="Aurevia Logo"
							className="h-7 sm:h-8 md:h-10 lg:h-12 w-auto invert"
						/>
					</Link>
				</div>

				{/* Main Content */}
				<div
					className={`flex min-h-screen items-center justify-center px-4 sm:px-6 md:px-10 lg:px-20 xl:px-32 py-24 transition-all duration-1000 ease-out ${
						contentVisible
							? 'opacity-100 translate-y-0 scale-100'
							: 'opacity-0 translate-y-3 scale-95'
					}`}
				>
					<div className="w-full max-w-md rounded-3xl border border-white/10 bg-white/5 backdrop-blur-2xl p-5 sm:p-6 md:p-8 shadow-[0_8px_32px_rgba(0,0,0,0.35)]">
						<Link
							to="/"
							className="mb-6 inline-flex items-center gap-2 text-base sm:text-lg font-medium text-cyan-300 hover:text-white"
						>
							<ArrowLeft className="size-5 sm:size-6" />
							Back to Home
						</Link>

						<h1 className="text-2xl sm:text-3xl font-bold text-white">
							Sign in to your account
						</h1>

						{error ? (
							<div
								className={`mt-6 p-6 rounded-2xl border ${
									error.type === 'ban'
										? 'bg-red-50 border-red-100 text-red-800'
										: 'bg-orange-50 border-orange-100 text-orange-800'
								}`}
							>
								<div className="flex items-center gap-3 mb-3">
									<error.icon className="size-6" />

									<h3 className="text-lg font-bold uppercase tracking-wider">
										Access Restricted
									</h3>
								</div>

								<p className="text-sm leading-relaxed">
									{error.message}
								</p>

								<button
									onClick={() => setError(null)}
									className="mt-4 text-xs font-bold uppercase tracking-widest underline"
								>
									Try another account
								</button>
							</div>
						) : (
							<>
								<form
									onSubmit={handleSubmit}
									className="mt-8 space-y-5"
								>
									{/* Email */}
									<div>
										<label className="block text-xl font-medium text-white">
											Email address
										</label>

										<div className="relative mt-1.5">
											<Mail className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-white" />

											<input
												type="email"
												required
												value={email}
												onChange={(e) =>
													setEmail(e.target.value)
												}
												placeholder="you@university.edu"
												className="w-full rounded-xl border border-white/10 bg-white/5 text-white placeholder:text-gray-400 py-3 pl-10 pr-4 text-sm backdrop-blur-md focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
											/>
										</div>
									</div>

									{/* Password */}
									<div>
										<label className="block text-xl font-medium text-white">
											Password
										</label>

										<div className="relative mt-1.5">
											<Lock className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-white" />

											<input
												type={
													showPassword
														? 'text'
														: 'password'
												}
												required
												value={password}
												onChange={(e) =>
													setPassword(e.target.value)
												}
												placeholder="Enter your password"
												className="w-full rounded-xl border border-white/10 bg-white/5 text-white placeholder:text-gray-400 py-3 pl-10 pr-11 text-sm backdrop-blur-md focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
											/>

											<button
												type="button"
												onClick={() =>
													setShowPassword(
														(prev) => !prev,
													)
												}
												className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white"
											>
												{showPassword ? (
													<EyeOff size={18} />
												) : (
													<Eye size={18} />
												)}
											</button>
										</div>

										<div className="flex justify-end px-1 pt-2">
											<button
												type="button"
												className="text-[10px] md:text-sm font-bold text-[#8c95f0] hover:text-[#d4d4d4]"
											>
												Forgot password?
											</button>
										</div>
									</div>

									<button
										type="submit"
										className="w-full rounded-xl bg-linear-to-r from-cyan-500 via-blue-600 to-indigo-600 py-3.5 text-sm font-bold text-white shadow-[0_0_30px_rgba(59,130,246,0.4)] hover:scale-[1.02] transition-all duration-300 active:scale-[0.98]"
									>
										Sign In
									</button>
								</form>
							</>
						)}
					</div>
				</div>
			</div>
		</div>
	);
}
