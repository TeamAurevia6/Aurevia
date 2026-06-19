import { useNavigate } from 'react-router-dom';
import { Calendar, Clock, MapPin, Video, Users, AlertCircle } from 'lucide-react';

export default function EventApprovalCard({ event }) {
	const navigate = useNavigate();

	// Format event date
	const formattedDate = new Date(event.date).toLocaleDateString('en-US', {
		weekday: 'short',
		month: 'short',
		day: 'numeric',
		year: 'numeric'
	});

	return (
		<div
			onClick={() => navigate(`/admin/event-approval/${event.id}`)}
			className="group flex flex-col bg-[#0f172a]/40 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden hover:border-purple-500/30 hover:shadow-[0_0_30px_rgba(168,85,247,0.15)] hover:scale-[1.01] transition-all duration-300 cursor-pointer select-none"
		>
			{/* Event Banner */}
			<div className="relative h-44 w-full overflow-hidden shrink-0">
				{event.bannerImage || event.banner ? (
					<img
						src={event.bannerImage || event.banner}
						alt={event.title}
						className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
					/>
				) : (
					<div className="h-full w-full bg-gradient-to-br from-purple-500/20 via-indigo-500/20 to-[#030712]/40 flex items-center justify-center border-b border-white/5">
						<span className="font-extrabold text-lg text-purple-400 opacity-60 tracking-wider">
							AUREVIA
						</span>
					</div>
				)}

				{/* Top Status & Mode Badges */}
				<div className="absolute top-4 left-4 flex flex-col gap-2 z-10">
					{/* Status Badge: Pending */}
					<span className="inline-flex items-center gap-1.5 bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full backdrop-blur-md shadow-lg animate-pulse">
						<AlertCircle className="size-3" />
						Pending
					</span>

					{/* Event Mode Badge (Online/Offline) */}
					<span
						className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border shadow-lg backdrop-blur-md ${
							event.mode === 'Online'
								? 'bg-blue-500/10 text-blue-400 border-blue-500/25'
								: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/25'
						}`}
					>
						{event.mode === 'Online' ? <Video size={10} /> : <MapPin size={10} />}
						{event.mode}
					</span>
				</div>
			</div>

			{/* Event Details Content */}
			<div className="flex-1 p-5 flex flex-col justify-between space-y-4">
				<div className="space-y-3">
					{/* Title */}
					<h3 className="font-extrabold text-base text-white group-hover:text-purple-400 transition-colors duration-200 line-clamp-2 leading-snug">
						{event.title}
					</h3>

					{/* Creator Metadata */}
					<p className="text-xs text-slate-400 truncate">
						Proposed by: <span className="font-semibold text-purple-300">{event.creatorName || event.creator?.name || 'Alumni Creator'}</span>
					</p>

					{/* Topic / Category Badge */}
					{event.topic && (
						<span className="inline-block text-[10px] font-bold text-slate-400 bg-white/5 border border-white/5 px-2 py-0.5 rounded-md">
							{event.topic}
						</span>
					)}

					{/* Time, Date, and Location */}
					<div className="space-y-2 pt-2 text-xs font-semibold text-slate-300">
						<div className="flex items-center gap-2.5">
							<Calendar size={13} className="text-purple-400" />
							<span>{formattedDate}</span>
						</div>
						<div className="flex items-center gap-2.5">
							<Clock size={13} className="text-purple-400" />
							<span>{event.time}</span>
						</div>
						<div className="flex items-center gap-2.5">
							<MapPin size={13} className="text-purple-400 shrink-0" />
							<span className="truncate">{event.location}</span>
						</div>
					</div>
				</div>

				<div className="space-y-4 pt-3 border-t border-white/10">
					{/* Capacity / Registrations indicator */}
					<div className="flex items-center justify-between text-xs font-semibold text-slate-400">
						<div className="flex items-center gap-1.5">
							<Users size={13} className="text-slate-400" />
							<span>Registered:</span>
						</div>
						<span className="font-bold text-white">
							{event.registeredCount || 0} / {event.maxCapacity || event.capacity || 100}
						</span>
					</div>

					{/* Bottom Actions */}
					<button
						onClick={(e) => {
							e.stopPropagation();
							navigate(`/admin/event-approval/${event.id}`);
						}}
						className="w-full py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 text-center text-xs font-bold text-slate-200 transition-all duration-300 cursor-pointer shadow-md hover:shadow-[0_4px_15px_rgba(255,255,255,0.02)]"
					>
						View Details
					</button>
				</div>
			</div>
		</div>
	);
}
