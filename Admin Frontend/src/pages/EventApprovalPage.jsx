import { useEffect } from 'react';
import { useEvents } from '../context/EventContext';
import Sidebar from '../components/layout/Sidebar';
import EventApprovalCard from '../components/eventApproval/EventApprovalCard';
import { CalendarCheck } from 'lucide-react';

export default function EventApprovalPage() {
	const { pendingEvents, loading, loadAllEvents } = useEvents();

	useEffect(() => {
		loadAllEvents();
	}, [loadAllEvents]);

	return (
		<div className="h-screen bg-[#02040a] text-slate-100 flex flex-col lg:flex-row relative overflow-hidden">
			{/* Ambient lighting effects */}
			<div className="absolute top-0 right-0 w-125 h-125 rounded-full bg-purple-500/5 blur-[150px] pointer-events-none" />
			<div className="absolute bottom-0 left-0 w-125 h-125 rounded-full bg-indigo-500/5 blur-[150px] pointer-events-none" />

			{/* Sidebar layout */}
			<Sidebar activeTab="events" />

			{/* Main moderation feed panel */}
			<main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 md:pt-20 pt-20 lg:pt-8 flex flex-col gap-6 relative z-10 max-h-screen overflow-y-auto">
				{/* Header Section */}
				<header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-white/10 select-none">
					<div>
						<h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
							Event Approval
						</h2>
						<p className="text-xs text-slate-400 mt-1">
							Review and moderate alumni event requests.
						</p>
					</div>

					{/* Count indicator pill */}
					{!loading && (
						<div className="flex items-center gap-2.5 self-start sm:self-auto bg-slate-800/40 border border-white/10 px-3.5 py-1.5 rounded-xl shadow-lg">
							<span className={`size-2.5 rounded-full bg-amber-500 ${pendingEvents.length > 0 ? 'animate-pulse' : ''}`} />
							<span className="text-xs font-bold text-slate-300">
								{pendingEvents.length} Pending Request{pendingEvents.length !== 1 ? 's' : ''}
							</span>
						</div>
					)}
				</header>

				{/* Primary Content Feed */}
				<div className="flex-1 min-w-0 pb-10">
					{loading ? (
						// SKELETON LOADER CARDS (GLASS MORPHIC)
						<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
							{Array.from({ length: 4 }).map((_, idx) => (
								<div
									key={idx}
									className="bg-slate-900/20 border border-white/5 rounded-2xl h-96 flex flex-col animate-pulse"
								>
									{/* Banner skeletal area */}
									<div className="h-44 w-full bg-white/5 border-b border-white/5 rounded-t-2xl" />
									
									{/* Detail fields skeletal area */}
									<div className="p-5 flex-1 flex flex-col justify-between space-y-4">
										<div className="space-y-3">
											<div className="h-6 w-3/4 bg-white/5 rounded-lg" />
											<div className="h-4 w-1/3 bg-white/5 rounded-lg" />
											<div className="h-4 w-1/2 bg-white/5 rounded-lg" />
											<div className="space-y-2 pt-2">
												<div className="h-4 w-full bg-white/5 rounded" />
												<div className="h-4 w-5/6 bg-white/5 rounded" />
											</div>
										</div>
										<div className="h-10 bg-white/5 border border-white/5 rounded-xl" />
									</div>
								</div>
							))}
						</div>
					) : pendingEvents.length === 0 ? (
						// GLASS MORPHIC EMPTY STATE
						<div className="flex flex-col items-center justify-center p-16 text-center rounded-3xl border border-white/10 bg-white/5 backdrop-blur-md shadow-2xl relative overflow-hidden my-6 max-w-2xl mx-auto">
							<div className="absolute -left-12 -top-12 w-32 h-32 rounded-full bg-purple-500/5 blur-2xl pointer-events-none" />
							<div className="w-16 h-16 rounded-full bg-purple-500/10 border border-purple-500/25 flex items-center justify-center text-purple-400 mb-5 shadow-[0_0_15px_rgba(168,85,247,0.15)]">
								<CalendarCheck className="w-8 h-8" />
							</div>
							<h3 className="text-lg font-bold text-white tracking-tight">
								No pending event requests
							</h3>
							<p className="text-xs text-slate-400 mt-2 max-w-sm leading-relaxed">
								All event submissions have been reviewed. There are no pending requests requiring admin attention at this moment.
							</p>
						</div>
					) : (
						// EVENT APPROVAL LIST (Responsive Column Layout)
						<div className="grid grid-cols-1 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 gap-6">
							{pendingEvents.map((event) => (
								<EventApprovalCard key={event.id} event={event} />
							))}
						</div>
					)}
				</div>
			</main>
		</div>
	);
}
