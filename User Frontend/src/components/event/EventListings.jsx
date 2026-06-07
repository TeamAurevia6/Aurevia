import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
	Calendar, Clock, MapPin, Video, CheckCircle, 
	Eye, Edit, Trash2, Radio, Share2, 
	AlertCircle, CalendarX, Plus, Users 
} from 'lucide-react';
import { useEvents } from '../../context/EventContext';

/* ==========================================
   CapacityBadge Component
   ========================================== */
function CapacityBadge({ registered, capacity }) {
	const ratio = capacity > 0 ? (registered / capacity) * 100 : 0;
	
	let colorClass = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
	let progressColor = 'bg-emerald-500';

	if (ratio >= 95) {
		colorClass = 'bg-rose-500/10 text-rose-400 border-rose-500/20';
		progressColor = 'bg-rose-500';
	} else if (ratio >= 75) {
		colorClass = 'bg-amber-500/10 text-amber-400 border-amber-500/20';
		progressColor = 'bg-amber-500';
	}

	return (
		<div className="flex flex-col gap-1.5 w-full">
			<div className={`inline-flex items-center justify-between border px-3 py-1 rounded-lg text-xs font-bold ${colorClass}`}>
				<span className="flex items-center gap-1">
					<Users size={12} />
					Capacity: {registered}/{capacity}
				</span>
				<span>{Math.round(ratio)}% Full</span>
			</div>
			<div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
				<div 
					className={`h-full rounded-full transition-all duration-500 ${progressColor}`}
					style={{ width: `${Math.min(ratio, 100)}%` }}
				/>
			</div>
		</div>
	);
}

/* ==========================================
   EventCard (Standard Listings Feed)
   ========================================== */
function EventCard({ event }) {
	const navigate = useNavigate();
	const { registeredEvents } = useEvents();

	const isRegistered = registeredEvents.some((e) => e.id === event.id);
	const isFull = event.registeredCount >= event.maxCapacity;

	const [isClosed, setIsClosed] = useState(false);

	useEffect(() => {
		const checkRegistrationClosed = () => {
			try {
				const startTimeStr = event.time ? event.time.split(' – ')[0] : '12:00 PM';
				const eventDateTime = new Date(`${event.date} ${startTimeStr}`);
				const now = Date.now();
				if (isNaN(eventDateTime.getTime())) {
					const eventDate = new Date(event.date);
					return eventDate.getTime() - now < 24 * 60 * 60 * 1000;
				}
				return eventDateTime.getTime() - now < 24 * 60 * 60 * 1000;
			} catch {
				return false;
			}
		};
		const closed = checkRegistrationClosed();
		Promise.resolve().then(() => {
			setIsClosed(closed);
		});
	}, [event]);

	return (
		<div 
			onClick={() => navigate(`/events/${event.id}`)}
			className="relative flex flex-col bg-slate-900 border border-white/10 rounded-3xl overflow-hidden hover:border-cyan-500/40 hover:shadow-[0_10px_30px_rgba(6,182,212,0.15)] transition-all duration-300 group cursor-pointer h-full"
		>
			<div className="relative h-48 w-full overflow-hidden shrink-0">
				{event.bannerImage ? (
					<img 
						src={event.bannerImage} 
						alt={event.title} 
						className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
					/>
				) : (
					<div className="h-full w-full bg-linear-to-br from-cyan-900 via-indigo-950 to-slate-900 flex items-center justify-center">
						<span className="font-extrabold text-2xl text-cyan-400 opacity-60 tracking-wider">AUREVIA</span>
					</div>
				)}

				<div className="absolute top-4 left-4 flex flex-col gap-2 z-10">
					{event.isLive && (
						<span className="inline-flex items-center gap-1 bg-red-600 text-white text-xs font-black uppercase tracking-widest px-3 py-1 rounded-full animate-pulse shadow-md">
							<span className="h-1.5 w-1.5 rounded-full bg-white animate-ping" />
							LIVE
						</span>
					)}
					<span className={`inline-flex items-center gap-1 text-xs font-black uppercase tracking-wider px-3 py-1 rounded-full shadow-md ${
						event.mode === 'Online' 
							? 'bg-cyan-500 text-slate-900' 
							: 'bg-indigo-600 text-white'
					}`}>
						{event.mode === 'Online' ? <Video size={10} /> : <MapPin size={10} />}
						{event.mode}
					</span>
				</div>
			</div>

			<div className="flex-1 p-5 flex flex-col justify-between">
				<div>
					<h3 className="font-extrabold text-lg text-white group-hover:text-cyan-300 transition-colors duration-200 line-clamp-2 leading-snug mb-3">
						{event.title}
					</h3>

					<div className="space-y-2 mb-4 text-xs font-semibold text-gray-400">
						<div className="flex items-center gap-2">
							<Calendar size={13} className="text-cyan-400" />
							<span>{new Date(event.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</span>
						</div>
						<div className="flex items-center gap-2">
							<Clock size={13} className="text-cyan-400" />
							<span>{event.time}</span>
						</div>
						<div className="flex items-center gap-2">
							<MapPin size={13} className="text-cyan-400 shrink-0" />
							<span className="truncate">{event.location}</span>
						</div>
					</div>
				</div>

				<div className="space-y-4">
					<CapacityBadge registered={event.registeredCount} capacity={event.maxCapacity} />

					<div className="flex items-center gap-2 pt-2 border-t border-white/5">
						<Link 
							to={`/events/${event.id}`}
							className="flex-1 py-2.5 rounded-xl border border-white/10 hover:bg-white/5 text-center text-xs font-bold text-gray-300 transition-colors duration-200"
						>
							View Details
						</Link>

						{isRegistered ? (
							<span className="flex-1 inline-flex items-center justify-center gap-1 py-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-xs font-black select-none">
								<CheckCircle size={12} />
								Registered
							</span>
						) : isClosed ? (
							<button 
								disabled
								className="flex-1 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-gray-500 text-xs font-black cursor-not-allowed select-none"
							>
								Closed
							</button>
						) : isFull ? (
							<button 
								disabled
								className="flex-1 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-gray-500 text-xs font-black cursor-not-allowed select-none"
							>
								Event Full
							</button>
						) : (
							<button
								onClick={(e) => {
									e.preventDefault();
									e.stopPropagation();
									navigate(`/events/${event.id}`);
								}}
								className="flex-1 py-2.5 rounded-xl bg-linear-to-r from-cyan-500 to-indigo-500 hover:from-cyan-400 hover:to-indigo-400 text-slate-950 hover:scale-[1.02] active:scale-[0.98] text-xs font-black transition-all duration-200 cursor-pointer shadow-[0_0_15px_rgba(6,182,212,0.2)]"
							>
								Register
							</button>
						)}
					</div>
				</div>
			</div>
		</div>
	);
}

/* ==========================================
   MyEventCard (Alumni Owner Dashboard Feed)
   ========================================== */
function MyEventCard({ event, onEdit, onGoLive }) {
	const navigate = useNavigate();
	const { deleteEvent, addToast, loading } = useEvents();

	const handleShare = (e) => {
		e.stopPropagation();
		const shareUrl = `${window.location.origin}/events/${event.id}`;
		navigator.clipboard.writeText(shareUrl);
		addToast('Event link copied to clipboard!', 'success');
	};

	const handleDelete = async (e) => {
		e.stopPropagation();
		if (window.confirm(`Are you sure you want to delete "${event.title}"?`)) {
			await deleteEvent(event.id);
		}
	};

	const isPending = event.status === 'pending';

	return (
		<div className="bg-slate-900 border border-white/10 rounded-3xl overflow-hidden hover:border-cyan-500/30 hover:shadow-2xl transition-all duration-300 flex flex-col h-full group">
			<div className="relative h-44 w-full overflow-hidden shrink-0">
				{event.bannerImage ? (
					<img src={event.bannerImage} alt={event.title} className="h-full w-full object-cover" />
				) : (
					<div className="h-full w-full bg-linear-to-br from-cyan-900 via-indigo-950 to-slate-900 flex items-center justify-center">
						<span className="font-extrabold text-lg text-cyan-400 opacity-60 tracking-wider">AUREVIA</span>
					</div>
				)}

				<div className="absolute top-4 left-4 flex flex-col gap-2 z-10">
					{isPending ? (
						<span className="inline-flex items-center gap-1 bg-amber-500 text-slate-950 text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full shadow-md">
							<AlertCircle size={10} />
							Pending Approval
						</span>
					) : (
						<span className="inline-flex items-center gap-1 bg-emerald-500 text-slate-950 text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full shadow-md">
							<CheckCircle size={10} />
							Approved
						</span>
					)}

					{event.isLive && (
						<span className="inline-flex items-center gap-1 bg-red-600 text-white text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full animate-pulse shadow-md">
							LIVE
						</span>
					)}
				</div>
			</div>

			<div className="p-5 flex-1 flex flex-col justify-between">
				<div>
					<h3 className="font-bold text-base text-white group-hover:text-cyan-300 transition-colors duration-200 line-clamp-2 leading-snug mb-3">
						{event.title}
					</h3>

					<div className="space-y-2 mb-4 text-xs font-semibold text-gray-400 border-b border-white/5 pb-4">
						<div className="flex items-center gap-2">
							<Calendar size={12} className="text-cyan-400" />
							<span>{new Date(event.date).toLocaleDateString()}</span>
						</div>
						<div className="flex items-center gap-2">
							<Clock size={12} className="text-cyan-400" />
							<span>{event.time}</span>
						</div>
						<div className="flex items-center gap-2">
							{event.mode === 'Online' ? <Video size={12} className="text-cyan-400" /> : <MapPin size={12} className="text-cyan-400" />}
							<span className="truncate">{event.location}</span>
						</div>
					</div>

					<div className="flex justify-between items-center text-xs font-bold text-gray-300 bg-white/5 px-3 py-2 rounded-xl border border-white/5 mb-4">
						<span>Registered:</span>
						<span>{event.registeredCount} / {event.maxCapacity} Capacity</span>
					</div>
				</div>

				<div className="space-y-2.5 pt-2 border-t border-white/5">
					<div className="grid grid-cols-2 gap-2">
						<button
							onClick={() => navigate(`/events/${event.id}`)}
							className="py-2.5 rounded-xl border border-white/10 hover:bg-white/5 text-gray-350 hover:text-white text-xs font-bold transition-all duration-200 cursor-pointer flex items-center justify-center gap-1"
						>
							<Eye size={12} />
							Details
						</button>

						{isPending ? (
							<button
								disabled
								className="py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-gray-500 text-xs font-extrabold cursor-not-allowed select-none flex items-center justify-center"
							>
								Waiting Approval
							</button>
						) : (
							<button
								onClick={handleShare}
								className="py-2.5 rounded-xl border border-white/10 hover:bg-white/5 text-gray-350 hover:text-white text-xs font-bold transition-all duration-200 cursor-pointer flex items-center justify-center gap-1"
							>
								<Share2 size={12} />
								Share Event
							</button>
						)}
					</div>

					{!isPending && (
						<div className="flex flex-col gap-2">
							<div className="grid grid-cols-2 gap-2">
								<button
									onClick={(e) => { e.stopPropagation(); onEdit(event); }}
									className="py-2.5 rounded-xl bg-white/5 hover:bg-cyan-500/10 border border-white/10 hover:border-cyan-500/20 text-cyan-300 text-xs font-bold transition-all duration-200 cursor-pointer flex items-center justify-center gap-1"
								>
									<Edit size={12} />
									Edit Event
								</button>

								{event.isLive ? (
									<button
										disabled
										className="py-2.5 rounded-xl bg-red-600/10 border border-red-600/20 text-red-400 text-xs font-black select-none flex items-center justify-center gap-1"
									>
										<Radio size={12} className="animate-pulse" />
										Live Now
									</button>
								) : (
									<button
										onClick={(e) => { e.stopPropagation(); onGoLive(event); }}
										className="py-2.5 rounded-xl bg-linear-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white text-xs font-black transition-all duration-200 cursor-pointer flex items-center justify-center gap-1 shadow-lg"
									>
										<Radio size={12} />
										Go Live
									</button>
								)}
							</div>

							<button
								onClick={handleDelete}
								disabled={loading}
								className="w-full py-2.5 rounded-xl bg-red-950/20 border border-red-900/30 text-red-400 hover:bg-red-900 hover:text-white text-xs font-bold transition-all duration-200 cursor-pointer flex items-center justify-center gap-1"
							>
								<Trash2 size={12} />
								Delete Event
							</button>
						</div>
					)}
				</div>
			</div>
		</div>
	);
}

/* ==========================================
   MAIN EXPORT: EventListings
   ========================================== */
export default function EventListings({ 
	events, 
	loading, 
	isAlumni, 
	isManagementView = false,
	onEdit = () => {},
	onGoLive = () => {},
	statusFilter = 'all'
}) {
	const navigate = useNavigate();

	if (loading) {
		return (
			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
				{[1, 2, 3, 4, 5, 6].map((i) => (
					<div key={i} className="bg-slate-900/50 border border-white/5 rounded-3xl h-96 flex flex-col">
						<div className="h-48 w-full bg-white/5 rounded-t-3xl" />
						<div className="p-5 flex-1 flex flex-col justify-between">
							<div className="space-y-3">
								<div className="h-6 w-3/4 bg-white/5 rounded-lg" />
								<div className="h-4 w-1/2 bg-white/5 rounded-lg" />
								<div className="h-4 w-5/6 bg-white/5 rounded-lg" />
							</div>
							<div className="h-10 bg-white/5 rounded-xl" />
						</div>
					</div>
				))}
			</div>
		);
	}

	if (!events || events.length === 0) {
		return (
			<div className="flex flex-col items-center justify-center py-20 px-4 bg-white/5 border border-white/10 rounded-3xl text-center max-w-2xl mx-auto shadow-xl">
				<div className="h-16 w-16 rounded-full bg-cyan-500/10 flex items-center justify-center text-cyan-400 mb-5 animate-bounce-slow">
					<CalendarX size={32} />
				</div>
				<h3 className="text-2xl font-black text-white tracking-tight mb-2">
					{isManagementView ? "No events created yet" : "No events found"}
				</h3>
				<p className="text-gray-400 text-sm max-w-sm leading-relaxed mb-6 font-semibold">
					{isManagementView 
						? (statusFilter === 'all' 
							? 'Start by creating your first event to connect with students and other alumni.'
							: `You have no events matching the status "${statusFilter}".`)
						: "We couldn't find any events matching your selected criteria. Try adjusting your search query or filters."
					}
				</p>
				{isAlumni && (
					<button
						onClick={() => navigate('/create-event')}
						className="inline-flex items-center gap-2 bg-linear-to-r from-cyan-500 to-indigo-500 hover:from-cyan-400 hover:to-indigo-400 text-slate-950 px-6 py-3 rounded-full font-extrabold text-sm shadow-[0_0_20px_rgba(6,182,212,0.2)] hover:scale-105 transition-all cursor-pointer"
					>
						<Plus size={16} />
						Create Event
					</button>
				)}
			</div>
		);
	}

	return (
		<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
			{events.map((event) => (
				<div key={event.id}>
					{isManagementView ? (
						<MyEventCard event={event} onEdit={onEdit} onGoLive={onGoLive} />
					) : (
						<EventCard event={event} />
					)}
				</div>
			))}
		</div>
	);
}
