import { useNavigate, useLocation } from 'react-router-dom';
import { 
	Plus, Compass, CheckCircle2, LayoutGrid, 
	Search, SlidersHorizontal, X, 
	FileStack, Clock, CheckCircle 
} from 'lucide-react';
import { useEvents } from '../../context/EventContext';

export default function EventHeader({ 
	activeTab, 
	isAlumni, 
	title = "Explore Events", 
	quote = "Discover, join, and grow through events",
	showSearchFilters = false,
	showStatusFilters = false,
	statusFilter = 'all',
	setStatusFilter = () => {}
}) {
	const navigate = useNavigate();
	const location = useLocation();
	const { searchQuery, setSearchQuery, eventTypeFilter, setEventTypeFilter } = useEvents();

	const handleTabClick = (tab) => {
		if (tab === 'my') {
			navigate('/events/my');
		} else {
			if (location.pathname === '/events/my') {
				navigate('/events', { state: { activeTab: tab } });
			} else {
				// We might not have setActiveTab passed in when on /events/my page,
				// but when on /events page it is handled via standard page state.
				navigate('/events', { state: { activeTab: tab } });
			}
		}
	};

	return (
		<div className="space-y-6 pb-6 border-b border-white/5">
			{/* Top row: Title + Actions */}
			<div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
				<div>
					<h1 className="text-3xl font-black text-black tracking-tight leading-none mb-2 bg-linear-to-r from-white via-gray-200 to-gray-400 bg-clip-text">
						{title}
					</h1>
					<p className="text-gray-600 text-sm font-semibold italic">
						"{quote}"
					</p>
				</div>

				<div className="flex flex-wrap items-center gap-4">
					{/* Navigation Tabs */}
					<div className="bg-slate-900 border border-white/10 p-1.5 rounded-2xl flex items-center gap-1 shadow-inner">
						<button
							type="button"
							onClick={() => handleTabClick('all')}
							className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${
								activeTab === 'all'
									? 'bg-linear-to-r from-cyan-500/20 to-indigo-500/10 border-l-2 border-cyan-400 text-cyan-300'
									: 'text-gray-400 hover:text-white'
							}`}
						>
							<Compass size={13} />
							All Events
						</button>

						<button
							type="button"
							onClick={() => handleTabClick('registered')}
							className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${
								activeTab === 'registered'
									? 'bg-linear-to-r from-cyan-500/20 to-indigo-500/10 border-l-2 border-cyan-400 text-cyan-300'
									: 'text-gray-400 hover:text-white'
							}`}
						>
							<CheckCircle2 size={13} />
							Registered Events
						</button>

						{isAlumni && (
							<button
								type="button"
								onClick={() => handleTabClick('my')}
								className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${
									activeTab === 'my'
										? 'bg-linear-to-r from-cyan-500/20 to-indigo-500/10 border-l-2 border-cyan-400 text-cyan-300'
										: 'text-gray-400 hover:text-white'
								}`}
							>
								<LayoutGrid size={13} />
								My Events
							</button>
						)}
					</div>

					{/* Alumni Only Create Button */}
					{isAlumni && (
						<button
							onClick={() => navigate('/create-event')}
							type="button"
							title="Create Event"
							className="inline-flex items-center gap-2 bg-linear-to-r from-cyan-500 to-indigo-500 hover:from-cyan-400 hover:to-indigo-400 text-slate-950 px-5 py-3.5 rounded-2xl font-black text-xs transition-all duration-300 hover:scale-[1.03] shadow-[0_0_20px_rgba(6,182,212,0.25)] active:scale-[0.97] cursor-pointer"
						>
							<Plus size={14} className="stroke-[3]" />
							Create Event
						</button>
					)}
				</div>
			</div>

			{/* Second row: Search & Filters (Online/Offline Mode) - Rendered on normal EventPage */}
			{showSearchFilters && (
				<div className="flex flex-col gap-4 sm:flex-row sm:items-center justify-between py-4 bg-gray-300 border border-white/10 px-5 rounded-3xl shadow-md">
					{/* Search Input */}
					<div className="relative flex-1">
						<Search className="absolute left-4 top-1/2 -translate-y-1/2 text-black size-4" />
						<input
							type="text"
							value={searchQuery}
							onChange={(e) => setSearchQuery(e.target.value)}
							placeholder="Search by event, hosts, speakers, skills..."
							className="w-full bg-slate-100 border border-white/10 rounded-2xl py-3 pl-11 pr-10 text-sm font-semibold text-white placeholder:text-black focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20 transition-all"
						/>
						{searchQuery && (
							<button
								type="button"
								onClick={() => setSearchQuery('')}
								className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white p-1 cursor-pointer"
							>
								<X size={14} />
							</button>
						)}
					</div>

					{/* Mode Dropdown */}
					<div className="flex items-center gap-3 shrink-0">
						<label className="text-xs font-black uppercase tracking-wider text-gray-800 flex items-center gap-1.5 select-none">
							<SlidersHorizontal
								size={12}
								className="text-cyan-600"
							/>
							Mode:
						</label>
						<select
							value={eventTypeFilter}
							onChange={(e) => setEventTypeFilter(e.target.value)}
							className="bg-slate-950 border border-white/10 rounded-2xl px-4 py-3 text-sm font-semibold text-white focus:outline-none focus:border-cyan-700/50 cursor-pointer shadow-md"
						>
							<option value="all">All Modes</option>
							<option value="online">💻 Online</option>
							<option value="offline">📍 Offline</option>
						</select>
					</div>
				</div>
			)}

			{/* Third row: Approval Status Filter tabs (for Alumni on MyEventsPage) */}
			{showStatusFilters && (
				<div className="bg-slate-900 border border-white/10 p-1.5 rounded-2xl flex flex-wrap items-center gap-1 shadow-md w-fit">
					{[
						{ id: 'all', name: 'All Created', icon: FileStack },
						{
							id: 'pending',
							name: 'Pending Approval',
							icon: Clock,
						},
						{
							id: 'approved',
							name: 'Approved Events',
							icon: CheckCircle,
						},
					].map((tab) => {
						const Icon = tab.icon;
						const isActive = statusFilter === tab.id;
						return (
							<button
								key={tab.id}
								type="button"
								onClick={() => setStatusFilter(tab.id)}
								className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${
									isActive
										? 'bg-linear-to-r from-cyan-500/20 to-indigo-500/10 border-l-2 border-cyan-400 text-cyan-300 shadow-md'
										: 'text-gray-400 hover:text-white'
								}`}
							>
								<Icon size={13} />
								{tab.name}
							</button>
						);
					})}
				</div>
			)}
		</div>
	);
}
