import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Eye, MessageSquare, CalendarDays, ExternalLink, Sparkles, Video, MapPin } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import { api } from '../services/api';
import Toast from '../components/Toast';

export default function Dashboard() {
	const navigate = useNavigate();

	const [currentUser] = useState(() => {
		const token = localStorage.getItem('token');
		const userStr = localStorage.getItem('user');
		if (token && userStr) {
			try {
				return JSON.parse(userStr);
			} catch {
				return null;
			}
		}
		return null;
	});

	const [upcomingEvents, setUpcomingEvents] = useState([]);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		if (!currentUser) {
			navigate('/login');
			return;
		}

		const fetchUpcoming = async () => {
			setLoading(true);
			try {
				const events = await api.events.list();
				// Filter: event.date >= today, sort chronologically, slice top 3
				const todayStr = new Date().toISOString().split('T')[0];
				const upcoming = events
					.filter(e => e.date >= todayStr)
					.sort((a, b) => new Date(a.date) - new Date(b.date))
					.slice(0, 3);
				setUpcomingEvents(upcoming);
			} catch (err) {
				console.error(err);
			} finally {
				setLoading(false);
			}
		};

		fetchUpcoming();
	}, [currentUser, navigate]);

	if (!currentUser) return null;

	const stats = [
		{ name: 'Total Connections', value: '142', icon: Users, color: 'text-cyan-400' },
		{ name: 'Profile Views', value: '389', icon: Eye, color: 'text-indigo-400' },
		{ name: 'Active Chats', value: '3', icon: MessageSquare, color: 'text-emerald-400' }
	];

	return (
		<div className="min-h-screen bg-slate-950 text-white flex">
			{/* Left Sidebar */}
			<Sidebar />

			{/* Center content */}
			<div className="flex-grow md:pl-64 flex flex-col min-h-screen">
				<Toast />

				<main className="flex-1 p-6 md:p-8 space-y-8 max-w-6xl mx-auto w-full">
					{/* Welcome Banner */}
					<div className="bg-linear-to-r from-slate-900 via-indigo-950 to-slate-900 border border-white/10 rounded-3xl p-6 md:p-8 relative overflow-hidden shadow-2xl">
						<div className="absolute top-0 right-0 h-40 w-40 rounded-full bg-cyan-500/10 blur-3xl" />
						<div className="space-y-2 relative z-10">
							<span className="text-xs font-black uppercase tracking-wider text-cyan-400 flex items-center gap-1.5 leading-none">
								<Sparkles size={12} />
								Welcome Back
							</span>
							<h1 className="text-2xl md:text-3xl font-black text-white leading-tight">
								Hello, {currentUser.name}!
							</h1>
							<p className="text-gray-400 text-xs font-semibold leading-relaxed max-w-md">
								Manage your alumni networking, message fellow developers, and discover upcoming community events.
							</p>
						</div>
					</div>

					{/* Stats Grid */}
					<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
						{stats.map((stat) => {
							const Icon = stat.icon;
							return (
								<div key={stat.name} className="bg-slate-900 border border-white/10 rounded-3xl p-5 shadow-xl flex items-center gap-4 hover:border-cyan-500/20 transition-all duration-300">
									<div className={`p-3 rounded-2xl bg-white/5 ${stat.color}`}>
										<Icon size={20} />
									</div>
									<div>
										<p className="text-xs font-bold text-gray-400">{stat.name}</p>
										<p className="text-xl font-black text-white mt-0.5">{stat.value}</p>
									</div>
								</div>
							);
						})}
					</div>

					{/* Layout Main Sections */}
					<div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
						{/* Left: Upcoming Events Widget */}
						<div className="lg:col-span-2 bg-slate-900 border border-white/10 rounded-3xl p-6 shadow-xl space-y-6">
							<div className="flex items-center justify-between border-b border-white/5 pb-3">
								<h3 className="text-lg font-black text-white flex items-center gap-2">
									<CalendarDays size={18} className="text-cyan-400" />
									Upcoming Events
								</h3>
								<button
									onClick={() => navigate('/events')}
									className="text-xs font-bold text-cyan-300 hover:text-white transition-colors cursor-pointer flex items-center gap-1"
								>
									View all events
									<ExternalLink size={10} />
								</button>
							</div>

							{loading ? (
								<div className="flex items-center justify-center py-10 text-gray-450 font-semibold animate-pulse">
									<div className="h-6 w-6 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin mr-2" />
									Fetching events...
								</div>
							) : upcomingEvents.length === 0 ? (
								<p className="text-center py-10 text-gray-400 text-xs font-bold italic">
									No upcoming events scheduled.
								</p>
							) : (
								<div className="space-y-4">
									{upcomingEvents.map((event) => (
										<div
											key={event.id}
											onClick={() => navigate(`/events/${event.id}`)}
											className="flex items-center justify-between p-4 bg-slate-950 border border-white/10 hover:border-cyan-500/30 rounded-2xl cursor-pointer hover:shadow-lg transition-all group"
										>
											<div className="flex items-center gap-3 overflow-hidden pr-2">
												<div className={`p-2.5 rounded-xl ${
													event.mode === 'Online' ? 'bg-cyan-500/10 text-cyan-400' : 'bg-indigo-500/10 text-indigo-400'
												}`}>
													{event.mode === 'Online' ? <Video size={16} /> : <MapPin size={16} />}
												</div>
												<div className="overflow-hidden text-left">
													<h4 className="font-extrabold text-xs text-white group-hover:text-cyan-300 transition-colors leading-snug truncate">
														{event.title}
													</h4>
													<span className="text-[10px] text-gray-450 font-bold block mt-1">
														{new Date(event.date).toLocaleDateString()} • {event.time}
													</span>
												</div>
											</div>
											<div className="shrink-0 text-cyan-300 group-hover:translate-x-1 transition-transform">
												<ExternalLink size={14} />
											</div>
										</div>
									))}
								</div>
							)}
						</div>

						{/* Right: Quick actions widget */}
						<div className="bg-slate-900 border border-white/10 rounded-3xl p-6 shadow-xl space-y-4 flex flex-col justify-between">
							<div className="space-y-2">
								<h3 className="text-lg font-black text-white">Quick Shortcuts</h3>
								<p className="text-gray-400 text-xs font-semibold leading-relaxed">
									Navigate Aurevia systems to post events, review approvals, or connect in chatrooms.
								</p>
							</div>

							<div className="space-y-2.5 pt-4">
								<button
									onClick={() => navigate('/events')}
									className="w-full py-3 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 text-center text-xs font-bold text-gray-200 transition-colors cursor-pointer"
								>
									Browse Event Feeds
								</button>
								{currentUser.role === 'alumni' && (
									<button
										onClick={() => navigate('/create-event')}
										className="w-full py-3 rounded-2xl bg-linear-to-r from-cyan-500 to-indigo-500 hover:from-cyan-400 hover:to-indigo-400 text-slate-950 font-black text-xs transition-all hover:scale-[1.02] cursor-pointer"
									>
										Create Event Request
									</button>
								)}
							</div>
						</div>
					</div>
				</main>

				{/* Simple Footer */}
				<footer className="py-6 border-t border-white/5 text-center text-xs text-gray-500 font-semibold bg-slate-950">
					© 2026 Aurevia Network. Connect, Collaborate, Innovate.
				</footer>
			</div>
		</div>
	);
}