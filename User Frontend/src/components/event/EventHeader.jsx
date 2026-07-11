import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
	Plus, Compass, CheckCircle2, LayoutGrid,
	Search, SlidersHorizontal, X,
	FileStack, Clock, CheckCircle, ChevronDown,
	CalendarX
} from 'lucide-react';
import { useEvents } from '../../context/EventContext';

export default function EventHeader({
	activeTab,
	isAlumni,
	quote = "Discover, join, and grow through events",
	showSearchFilters = false,
	showStatusFilters = false,
	statusFilter = 'all',
	setStatusFilter = () => { }
}) {
	const navigate = useNavigate();
	const location = useLocation();
	const { searchQuery, setSearchQuery, eventTypeFilter, setEventTypeFilter } = useEvents();

	const [isOpen, setIsOpen] = useState(false);
	const dropdownRef = useRef(null);

	useEffect(() => {
		const handleClickOutside = (event) => {
			if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
				setIsOpen(false);
			}
		};

		if (isOpen) {
			document.addEventListener('mousedown', handleClickOutside);
		}
		return () => {
			document.removeEventListener('mousedown', handleClickOutside);
		};
	}, [isOpen]);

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
		<div className="space-y-6 border-b border-white/5">
			{/* Top row: Title + Actions */}
			<div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
				<div>
					<h1 className="flex gap-2 text-3xl font-black text-black tracking-tight leading-none mb-2">
						Explore
						<span className="text-transparent bg-clip-text bg-linear-to-r from-cyan-600 to-blue-600">
							Events
						</span>
					</h1>
					<p className="text-gray-600 text-sm font-semibold italic">
						"{quote}"
					</p>
				</div>

				<div className="flex flex-wrap items-center gap-4">
					{/* Navigation Tabs */}
					<div className="bg-white/45 backdrop-blur-xl border border-white/40 p-1.5 rounded-2xl flex items-center gap-1 shadow-inner">
						<button
							type="button"
							onClick={() => handleTabClick('all')}
							className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${activeTab === 'all'
								? 'bg-linear-to-r from-cyan-500 to-indigo-500/60 border-l-2 border-cyan-400 text-gray-100'
								: 'text-black hover:text-blue-800'
								}`}
						>
							<Compass size={13} />
							All Events
						</button>

						<button
							type="button"
							onClick={() => handleTabClick('registered')}
							className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${activeTab === 'registered'
								? 'bg-linear-to-r from-cyan-500 to-indigo-500/60 border-l-2 border-cyan-400 text-gray-100'
								: 'text-black hover:text-blue-800'
								}`}
						>
							<CheckCircle2 size={13} />
							Registered Events
						</button>

						{isAlumni && (
							<button
								type="button"
								onClick={() => handleTabClick('my')}
								className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${activeTab === 'my'
									? 'bg-linear-to-r from-cyan-500 to-indigo-500/60 border-l-2 border-cyan-400 text-gray-100'
									: 'text-black hover:text-blue-800'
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
							className="inline-flex items-center gap-2 bg-linear-to-r from-cyan-500 to-indigo-500 hover:from-cyan-400 hover:to-indigo-400 text-slate-50 px-5 py-3.5 rounded-2xl font-black text-xs transition-all duration-300 hover:scale-[1.03] shadow-[0_0_20px_rgba(6,182,212,0.25)] active:scale-[0.97] cursor-pointer"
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
						<div className="relative" ref={dropdownRef}>
							<button
								type="button"
								onClick={() => setIsOpen(!isOpen)}
								className="flex items-center justify-between gap-2 bg-slate-100 border border-white/10 rounded-2xl px-4 py-3 text-sm font-semibold text-black focus:outline-none focus:border-cyan-700/50 cursor-pointer shadow-md select-none transition-all duration-200 min-w-32.5"
							>
								<span>
									{eventTypeFilter === 'all' && 'All Modes'}
									{eventTypeFilter === 'online' && '💻 Online'}
									{eventTypeFilter === 'offline' && '📍 Offline'}
								</span>
								<ChevronDown size={14} className={`text-black transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
							</button>

							{isOpen && (
								<div className="absolute right-0 mt-1 w-44 bg-slate-100 border border-white/10 rounded-2xl p-1.5 shadow-2xl z-50 animate-in fade-in slide-in-from-top-2 duration-150 origin-top-right">
									<button
										type="button"
										onClick={() => {
											setEventTypeFilter('all');
											setIsOpen(false);
										}}
										className={`w-full text-left px-4 py-2.5 text-sm font-semibold rounded-xl transition-colors cursor-pointer ${eventTypeFilter === 'all'
											? 'bg-cyan-500/10 text-cyan-400 border-l-2 border-cyan-400'
											: 'text-black hover:bg-white/5'
											}`}
									>
										All Modes
									</button>
									<button
										type="button"
										onClick={() => {
											setEventTypeFilter('online');
											setIsOpen(false);
										}}
										className={`w-full text-left px-4 py-2.5 text-sm font-semibold rounded-xl transition-colors cursor-pointer mt-1 ${eventTypeFilter === 'online'
											? 'bg-cyan-500/10 text-cyan-400 border-l-2 border-cyan-400'
											: 'text-black hover:bg-white/5'
											}`}
									>
										💻 Online
									</button>
									<button
										type="button"
										onClick={() => {
											setEventTypeFilter('offline');
											setIsOpen(false);
										}}
										className={`w-full text-left px-4 py-2.5 text-sm font-semibold rounded-xl transition-colors cursor-pointer mt-1 ${eventTypeFilter === 'offline'
											? 'bg-cyan-500/10 text-cyan-400 border-l-2 border-cyan-400'
											: 'text-black hover:bg-white/5'
											}`}
									>
										📍 Offline
									</button>
								</div>
							)}
						</div>
					</div>
				</div>
			)}

			{/* Third row: Approval Status Filter tabs (for Alumni on MyEventsPage) */}
			{showStatusFilters && (
				<div className="bg-white/45 backdrop-blur-xl border border-white/40 p-1.5 rounded-2xl flex flex-wrap items-center gap-1 shadow-md w-fit">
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
						{
							id: 'rejected',
							name: 'Rejected Events',
							icon: X,
						},
						{
							id: 'ended',
							name: 'Ended Events',
							icon: CalendarX,
						},
					].map((tab) => {
						const Icon = tab.icon;
						const isActive = statusFilter === tab.id;
						return (
							<button
								key={tab.id}
								type="button"
								onClick={() => setStatusFilter(tab.id)}
								className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${isActive
									? 'bg-linear-to-r from-cyan-500 to-indigo-500/60 border-l-2 border-cyan-400 text-gray-200'
									: 'text-black hover:text-blue-800'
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
