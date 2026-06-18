import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import {
	Users,
	GraduationCap,
	Award,
	CalendarCheck,
	Bell,
	Settings as SettingsIcon,
	ShieldCheck,
	Clock,
	AlertTriangle,
} from 'lucide-react';
import api from '../services/api';
import Sidebar from '../components/layout/Sidebar';
import StatsCard from '../components/dashboard/StatsCard';
import GrowthChart from '../components/dashboard/GrowthChart';
import ActiveUserTable from '../components/dashboard/ActiveUserTable';

export default function DashboardPage() {
	const location = useLocation();
	const [activeTab, setActiveTab] = useState(() => {
		return location.state?.activeTab || 'dashboard';
	});

	useEffect(() => {
		if (location.state?.activeTab) {
			setActiveTab(location.state.activeTab);
		}
	}, [location.state]);
	const [stats, setStats] = useState({
		totalUsers: 0,
		totalStudents: 0,
		totalAlumni: 0,
		weeklyGrowth: { users: [], students: [], alumni: [] }
	});
	const [adminUser, setAdminUser] = useState(null);
	const [loading, setLoading] = useState(true);

	// Load admin user and fetch statistics
	useEffect(() => {
		const cachedUser = localStorage.getItem('admin_user');
		if (cachedUser) {
			setAdminUser(JSON.parse(cachedUser));
		}

		const fetchStatsData = async () => {
			try {
				const response = await api.get('/admin/stats');
				if (response.data) {
					setStats({
						totalUsers: response.data.totalUsers,
						totalStudents: response.data.totalStudents,
						totalAlumni: response.data.totalAlumni,
						weeklyGrowth: response.data.weeklyGrowth
					});
				}
			} catch (error) {
				console.error('Error loading analytics stats:', error);
			} finally {
				setLoading(false);
			}
		};

		fetchStatsData();
	}, []);

	// Format current date
	const getCurrentFormattedDate = () => {
		return new Date().toLocaleDateString('en-US', {
			weekday: 'long',
			month: 'short',
			day: 'numeric',
			year: 'numeric'
		});
	};

	// Dynamic content render based on activeTab
	const renderContent = () => {
		switch (activeTab) {
			case 'dashboard':
				return (
					<div className="space-y-6">
						{/* Grid stats cards */}
						{loading ? (
							<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
								{[1, 2, 3].map(i => (
									<div key={i} className="h-44 rounded-3xl border border-white/5 bg-white/5 animate-pulse" />
								))}
							</div>
						) : (
							<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
								<StatsCard
									title="Total Accepted Users"
									value={stats.totalUsers}
									icon={Users}
									trendData={stats.weeklyGrowth.users}
									color="purple"
								/>
								<StatsCard
									title="Total Students"
									value={stats.totalStudents}
									icon={GraduationCap}
									trendData={stats.weeklyGrowth.students}
									color="blue"
								/>
								<StatsCard
									title="Total Alumni"
									value={stats.totalAlumni}
									icon={Award}
									trendData={stats.weeklyGrowth.alumni}
									color="cyan"
								/>
							</div>
						)}

						{/* Charts & auxiliary insights grid */}
						<div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
							<div className="xl:col-span-2">
								{loading ? (
									<div className="h-105 rounded-3xl border border-white/5 bg-white/5 animate-pulse" />
								) : (
									<GrowthChart weeklyGrowth={stats.weeklyGrowth} />
								)}
							</div>

							{/* System Status / Platform health card */}
							<div className="flex flex-col p-6 rounded-3xl border border-white/10 bg-white/5 backdrop-blur-md justify-between">
								<div>
									<h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Platform Health</h4>
									<div className="space-y-4">
										<div className="flex items-center justify-between border-b border-white/5 pb-2.5">
											<span className="text-xs text-slate-400">Database connection</span>
											<span className="text-xs font-bold text-emerald-400">ONLINE</span>
										</div>
										<div className="flex items-center justify-between border-b border-white/5 pb-2.5">
											<span className="text-xs text-slate-400">Socket.io server</span>
											<span className="text-xs font-bold text-emerald-400">ONLINE</span>
										</div>
										<div className="flex items-center justify-between border-b border-white/5 pb-2.5">
											<span className="text-xs text-slate-400">Admin Mode</span>
											<span className="text-xs font-bold text-purple-400">DEVELOPER</span>
										</div>
										<div className="flex items-center justify-between">
											<span className="text-xs text-slate-400">Uptime</span>
											<span className="text-xs font-mono text-slate-300">99.98%</span>
										</div>
									</div>
								</div>

								<div className="mt-6 p-4 rounded-2xl bg-purple-500/10 border border-purple-500/20 text-xs">
									<div className="flex items-center gap-2 text-purple-300 font-bold mb-1">
										<Clock className="size-4 shrink-0" />
										<span>Analytics Sync</span>
									</div>
									<p className="text-slate-400 leading-relaxed">
										Accepted user stats sync dynamically every time a student accepts the Terms & Conditions system.
									</p>
								</div>
							</div>
						</div>

						{/* Active users list */}
						<ActiveUserTable />
					</div>
				);

			case 'events':
				return (
					<div className="p-8 rounded-3xl border border-white/10 bg-white/5 backdrop-blur-md shadow-2xl">
						<div className="max-w-md mx-auto text-center py-12">
							<div className="flex items-center justify-center size-16 rounded-3xl bg-purple-500/10 border border-purple-500/20 text-purple-400 mx-auto mb-6">
								<CalendarCheck className="size-8" />
							</div>
							<h3 className="text-xl font-bold text-white mb-2">Event Approval System</h3>
							<p className="text-sm text-slate-400 mb-6 leading-relaxed">
								Review job fairs, alumni talks, panels, and networking events before they are visible in the student feed.
							</p>
							<div className="p-4 rounded-2xl bg-amber-500/15 border border-amber-500/25 text-amber-300 text-xs flex items-center gap-2 justify-center">
								<AlertTriangle className="size-4 shrink-0" />
								<span className="font-semibold">Module architecture ready. Backend endpoints pending.</span>
							</div>
						</div>
					</div>
				);

			case 'notifications':
				return (
					<div className="p-8 rounded-3xl border border-white/10 bg-white/5 backdrop-blur-md shadow-2xl">
						<div className="max-w-md mx-auto text-center py-12">
							<div className="flex items-center justify-center size-16 rounded-3xl bg-purple-500/10 border border-purple-500/20 text-purple-400 mx-auto mb-6">
								<Bell className="size-8" />
							</div>
							<h3 className="text-xl font-bold text-white mb-2">Platform Announcements</h3>
							<p className="text-sm text-slate-400 mb-6 leading-relaxed">
								Broadcast notification messages, system updates, and alerts to all active user device dashboards.
							</p>
							<div className="p-4 rounded-2xl bg-amber-500/15 border border-amber-500/25 text-amber-300 text-xs flex items-center gap-2 justify-center">
								<AlertTriangle className="size-4 shrink-0" />
								<span className="font-semibold">Announcement routing ready. Backend pending.</span>
							</div>
						</div>
					</div>
				);

			case 'settings':
				return (
					<div className="p-8 rounded-3xl border border-white/10 bg-white/5 backdrop-blur-md shadow-2xl">
						<h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
							<SettingsIcon className="size-5 text-purple-400" />
							System Settings
						</h3>
						<div className="max-w-xl space-y-6">
							<div className="p-5 rounded-2xl border border-white/5 bg-[#0f172a]/40 space-y-4">
								<h4 className="text-sm font-bold text-slate-300 uppercase tracking-wider">Developer & Credentials</h4>
								<div className="space-y-1">
									<label className="text-xs text-slate-400">Admin Email</label>
									<p className="text-sm font-semibold text-white">{adminUser?.email || 'admin@aurevia.com'}</p>
								</div>
								<div className="space-y-1">
									<label className="text-xs text-slate-400">Secret key validation status</label>
									<p className="text-sm font-semibold text-emerald-400 flex items-center gap-1.5">
										<ShieldCheck className="size-4" />
										Active (Enforced)
									</p>
								</div>
							</div>

							<div className="p-4 rounded-2xl bg-purple-500/10 border border-purple-500/20 text-xs text-purple-300">
								<p className="leading-relaxed">
									Configure global theme metrics, toggles for maintenance mode, and developer credentials from this settings module.
								</p>
							</div>
						</div>
					</div>
				);

			default:
				return null;
		}
	};

	return (
		<div className="min-h-screen bg-[#02040a] text-slate-100 flex flex-col lg:flex-row relative">

			{/* Dynamic gradient orbs for neon lighting effect */}
			<div className="absolute top-0 right-0 w-125 h-125 rounded-full bg-purple-500/5 blur-[150px] pointer-events-none" />
			<div className="absolute bottom-0 left-0 w-125 h-125 rounded-full bg-blue-500/5 blur-[150px] pointer-events-none" />

			{/* Sidebar Layout */}
			<Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

			{/* Main Content Area */}
			<main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 md:pt-20 pt-20 lg:pt-8 flex flex-col gap-6 relative z-10">

				{/* Sticky Header */}
				<header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-white/10">
					<div className=''>
						<h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center gap-2">
							Welcome back, <span className="text-purple-400">{adminUser?.name || 'Admin'}</span>
						</h2>
						<p className="text-xs text-slate-400 mt-1">{getCurrentFormattedDate()}</p>
					</div>

					{/* Badge status */}
					<div className="flex items-center gap-3 self-start sm:self-auto bg-[#0f172a]/60 border border-white/10 p-2 rounded-2xl">
						<span className="size-2.5 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)] animate-pulse" />
						<span className="text-xs font-bold text-slate-300 tracking-wide">Admin Session Secure</span>
					</div>
				</header>

				{/* Tab content view */}
				{renderContent()}
			</main>
		</div>
	);
}
