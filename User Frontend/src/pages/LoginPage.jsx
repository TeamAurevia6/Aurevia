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
import { login as authServiceLogin } from '../services/authService';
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
		const isSmall = typeof window !== 'undefined' && window.innerWidth <= 840;
		if (isSmall) return 'hidden';
		return location.state?.playSplash ? 'playing' : 'hidden';
	});
	const [isSmallScreen, setIsSmallScreen] = useState(() => {
		return typeof window !== 'undefined' && window.innerWidth <= 840;
	});
	const [animateContent, setAnimateContent] = useState(false);
	const contentVisible = animateContent;
	useEffect(() => {
		const handleResize = () => {
			setIsSmallScreen(window.innerWidth <= 840);
		};
		window.addEventListener('resize', handleResize);
		return () => window.removeEventListener('resize', handleResize);
	}, []);
	useEffect(() => {
		if (splashState === 'hidden') {
			const timer = setTimeout(() => {
				setAnimateContent(true);
			}, 100);
			return () => clearTimeout(timer);
		}
	}, [splashState]);
	useEffect(() => {
		if (location.state?.playSplash && !isSmallScreen) {
			navigate(location.pathname, {
				replace: true,
				state: { ...location.state, playSplash: false },
			});
		}
	}, [location.pathname, location.state, navigate, isSmallScreen]);
	const handleVideoEnd = () => {
		setSplashState('fading');
		setTimeout(() => {
			setSplashState('hidden');
			setAnimateContent(true);
		}, 1000);
	};
	const handleSubmit = async (e) => {
		e.preventDefault();
		setError(null);
		const isSuspended = email.includes('suspended');
		try {
			await authServiceLogin(email, password);
			const redirectUrl = location.state?.redirectAfterLogin || sessionStorage.getItem('redirectAfterLogin');
			if (redirectUrl) {
				sessionStorage.removeItem('redirectAfterLogin');
				navigate(redirectUrl, { replace: true });
			} else {
				navigate('/dashboard');
			}
		} catch (err) {
			const errMsg =
				err?.response?.data?.message ||
				err?.message ||
				'Login failed. Please try again.';
			const isBan =
				errMsg.toLowerCase().includes('ban') ||
				errMsg.toLowerCase().includes('banned');
			const isBlock =
				errMsg.toLowerCase().includes('block') ||
				errMsg.toLowerCase().includes('suspended') ||
				isSuspended;
			setError({
				type: isBan ? 'ban' : isBlock ? 'block' : 'invalid',
				message: errMsg,
				icon: isBan ? Ban : AlertCircle,
			});
		}
	};

	return (
		<div className="min-h-screen flex justify-center items-end">
			<>
				{/* Splash Video */}
				{splashState !== 'hidden' && (
					<div
						className={`fixed inset-0 z-9999 transition-opacity duration-1000 ${splashState === 'fading' ? 'opacity-0' : 'opacity-100'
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

				<div className="relative min-h-screen w-full overflow-x-hidden overflow-y-auto flex flex-col min-[841px]:block bg-linear-to-br from-[#020617] via-[#0f172a] to-[#020617]">
					{/* Logo */}
					<div className="absolute top-4 left-4 sm:top-6 sm:left-6 z-20">
						<Link
							to="/"
							className={`flex items-center gap-2.5 transition-all duration-1000 ease-out ${contentVisible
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
						className={`flex min-h-screen items-center justify-center px-4 sm:px-6 md:px-10 lg:px-20 xl:px-32 py-24 transition-all duration-1000 ease-out ${contentVisible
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
									className={`mt-6 p-6 rounded-2xl border ${error.type === 'ban'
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
			</>
		</div>
	);
}
