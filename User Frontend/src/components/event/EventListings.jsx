import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
	Calendar,
	Clock,
	MapPin,
	Video,
	CheckCircle,
	Eye,
	Share2,
	AlertCircle,
	CalendarX,
	Plus,
	Users,
	Sparkles,
	Trash2,
	CalendarClock,
} from "lucide-react";
import { useEvents } from "../../context/EventContext";
import { isJoinButtonEnabled, isEventEnded } from "../../lib/eventHelpers";
import { getCurrentUser } from "../../services/authService";
import { toast } from 'sonner';

/* ==========================================
   CapacityBadge Component
   ========================================== */
function CapacityBadge({ registered, capacity }) {
	const ratio = capacity > 0 ? (registered / capacity) * 100 : 0;

	let colorClass = "text-emerald-700 bo";
	let progressColor = "bg-emerald-500";

	if (ratio >= 95) {
		colorClass = "text-rose-700";
		progressColor = "bg-rose-500";
	} else if (ratio >= 75) {
		colorClass = "text-amber-700";
		progressColor = "bg-amber-500";
	}

	return (
		<div className="flex flex-col gap-1.5 w-full">
			<div
				className={`inline-flex items-center justify-between px-3 py-1 rounded-lg text-xs font-bold ${colorClass}`}
			>
				<span className="flex items-center gap-1">
					<Users size={12} />
					Capacity: {registered}/{capacity}
				</span>
				<span>{Math.round(ratio)}% Full</span>
			</div>
			<div className="h-1.5 w-full bg-slate-200/60 rounded-full overflow-hidden">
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
	const { registeredEvents, addToast } = useEvents();

	const currentUser = getCurrentUser();
	const isCreator = currentUser && event.creatorId === currentUser.id;

	const isRegistered = registeredEvents.some((e) => e.id === event.id);
	const isFull = event.registeredCount >= event.maxCapacity;

	const [isClosed, setIsClosed] = useState(false);

	useEffect(() => {
		const checkRegistrationClosed = () => {
			try {
				const startTimeStr = event.time
					? event.time.split(" – ")[0]
					: "12:00 PM";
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
			className="relative flex flex-col bg-white/45 backdrop-blur-xl border border-gray-300 rounded-3xl overflow-hidden hover:shadow-[0_0_30px_rgba(2,30,169,0.5)] hover:-translate-y-1.5 transition-all duration-300 group cursor-pointer h-full"
		>
			<div className="relative h-48 w-full overflow-hidden shrink-0">
				{event.bannerImage ? (
					<img
						src={event.bannerImage}
						alt={event.title}
						className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
					/>
				) : (
					<div className="h-full w-full bg-linear-to-br from-cyan-500/20 via-indigo-500/20 to-slate-100 flex items-center justify-center">
						<span className="font-extrabold text-2xl text-cyan-600 opacity-60 tracking-wider">
							AUREVIA
						</span>
					</div>
				)}

				<div className="absolute top-4 left-4 flex flex-col gap-2 z-10">
					{event.isLive && (
						<span className="inline-flex items-center gap-1 bg-red-600 text-white text-xs font-black uppercase tracking-widest px-3 py-1 rounded-full animate-pulse shadow-md">
							<span className="h-1.5 w-1.5 rounded-full bg-white animate-ping" />
							LIVE
						</span>
					)}
					<span
						className={`inline-flex items-center gap-1 text-xs font-black uppercase tracking-wider px-3 py-1 rounded-full shadow-md ${event.mode === "Online"
							? "bg-cyan-500 text-slate-900"
							: "bg-indigo-600 text-white"
							}`}
					>
						{event.mode === "Online" ? (
							<Video size={10} />
						) : (
							<MapPin size={10} />
						)}
						{event.mode}
					</span>
				</div>
			</div>

			<div className="flex-1 p-5 flex flex-col justify-between">
				<div>
					<h3 className="font-extrabold text-lg text-slate-800 group-hover:text-cyan-600 transition-colors duration-200 line-clamp-2 leading-snug mb-3">
						{event.title}
					</h3>

					<div className="space-y-2 mb-4 text-xs font-semibold text-slate-600">
						<div className="flex items-center gap-2">
							<Calendar size={13} className="text-cyan-600" />
							<span>
								{new Date(event.date).toLocaleDateString(
									"en-US",
									{
										weekday: "short",
										month: "short",
										day: "numeric",
										year: "numeric",
									},
								)}
							</span>
						</div>
						<div className="flex items-center gap-2">
							<Clock size={13} className="text-cyan-600" />
							<span>{event.time}</span>
						</div>
						<div className="flex items-center gap-2">
							<MapPin
								size={13}
								className="text-cyan-600 shrink-0"
							/>
							<span className="truncate">{event.location}</span>
						</div>
					</div>
				</div>

				<div className="space-y-4">
					<CapacityBadge
						registered={event.registeredCount}
						capacity={event.maxCapacity}
					/>

					<div className="flex items-center gap-2 pt-2 border-t border-slate-200/50">
						<Link
							to={`/events/${event.id}`}
							className="flex-1 py-2.5 rounded-xl border border-slate-400/60 hover:bg-slate-50 text-center text-xs font-bold text-slate-700 transition-colors duration-200"
						>
							View Details
						</Link>

						{isCreator ? (
							<button
								onClick={(e) => {
									e.preventDefault();
									e.stopPropagation();
									if (sessionStorage.getItem('demoMode')) {
										toast.error('You are in Demo Mode. Changes are disabled.', {
											id: 'demo-mode-action-warning'
										});
										return;
									}
									const shareUrl = `${window.location.origin}/events/${event.id}`;
									navigator.clipboard.writeText(shareUrl);
									addToast(
										"Event link copied to clipboard!",
										"success",
									);
								}}
								className="flex-1 py-2.5 rounded-xl bg-linear-to-r from-cyan-500 to-indigo-500 hover:from-cyan-400 hover:to-indigo-400 text-slate-950 hover:scale-[1.02] active:scale-[0.98] text-xs font-black transition-all duration-200 cursor-pointer shadow-[0_0_15px_rgba(6,182,212,0.2)]"
							>
								Share Event
							</button>
						) : isRegistered ? (
							event.mode === "Online" ? (
								<button
									onClick={(e) => {
										e.preventDefault();
										e.stopPropagation();
										if (event.meetingLink) {
											window.open(
												event.meetingLink,
												"_blank",
												"noopener,noreferrer",
											);
										}
									}}
									disabled={!isJoinButtonEnabled(event)}
									className={`flex-1 py-2.5 rounded-xl text-center text-xs font-black transition-all duration-200 cursor-pointer ${isJoinButtonEnabled(event)
										? "bg-linear-to-r from-blue-500 to-blue-600 hover:from-blue-400 hover:to-blue-500 text-slate-200 hover:scale-[1.02] active:scale-[0.98] shadow-md"
										: "bg-slate-100 border border-slate-200 text-slate-400 cursor-not-allowed select-none"
										}`}
								>
									Join Now
								</button>
							) : (
								<div
									onClick={(e) => {
										e.preventDefault();
										e.stopPropagation();
									}}
									className="flex-1 py-2.5 px-3 rounded-xl bg-slate-100 border border-slate-200 text-center text-[10px] font-semibold text-slate-700 truncate"
									title={event.location}
								>
									📍 {event.location}
								</div>
							)
						) : isClosed ? (
							<button
								disabled
								className="flex-1 py-2.5 rounded-xl bg-slate-100 border border-slate-200 text-slate-400 text-xs font-black cursor-not-allowed select-none"
							>
								Registration Closed
							</button>
						) : isFull ? (
							<button
								disabled
								className="flex-1 py-2.5 rounded-xl bg-slate-100 border border-slate-200 text-slate-400 text-xs font-black cursor-not-allowed select-none"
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
function MyEventCard({ event }) {
	const navigate = useNavigate();
	const { deleteEvent, addToast } = useEvents();

	const handleShare = (e) => {
		e.stopPropagation();
		if (sessionStorage.getItem('demoMode')) {
			toast.error('You are in Demo Mode. Changes are disabled.', {
				id: 'demo-mode-action-warning'
			});
			return;
		}
		const shareUrl = `${window.location.origin}/events/${event.id}`;
		navigator.clipboard.writeText(shareUrl);
		addToast("Event link copied to clipboard!", "success");
	};

	const handleDelete = async (e) => {
		e.stopPropagation();
		if (window.confirm(`Are you sure you want to delete "${event.title}"?`)) {
			await deleteEvent(event.id);
		}
	};

	const isPending = event.status === "pending";
	const isRejected = event.status === "rejected";
	const isEnded = isEventEnded(event);

	return (
		<div className="bg-white/45 backdrop-blur-xl border border-gray-300  rounded-3xl overflow-hidden hover:shadow-[0_0_30px_rgba(2,30,169,0.5)] hover:-translate-y-1.5 transition-all duration-300 flex flex-col h-full group">
			<div className="relative h-44 w-full overflow-hidden shrink-0">
				{event.bannerImage ? (
					<img
						src={event.bannerImage}
						alt={event.title}
						className="h-full w-full object-cover"
					/>
				) : (
					<div className="h-full w-full bg-linear-to-br from-cyan-500/20 via-indigo-500/20 to-slate-100 flex items-center justify-center">
						<span className="font-extrabold text-lg text-cyan-600 opacity-60 tracking-wider">
							AUREVIA
						</span>
					</div>
				)}

				<div className="absolute top-4 left-4 flex flex-col gap-2 z-10">
					{isEnded ? (
						<span className="inline-flex items-center gap-1 bg-slate-500 text-white text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full shadow-md">
							<CalendarClock size={10} />
							Ended
						</span>
					) : isPending ? (
						<span className="inline-flex items-center gap-1 bg-amber-500 text-slate-950 text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full shadow-md">
							<AlertCircle size={10} />
							Pending Approval
						</span>
					) : isRejected ? (
						<span className="inline-flex items-center gap-1 bg-rose-650 bg-rose-600 text-white text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full shadow-md">
							<AlertCircle size={10} />
							Rejected
						</span>
					) : (
						<span className="inline-flex items-center gap-1 bg-emerald-500 text-slate-950 text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full shadow-md">
							<CheckCircle size={10} />
							Approved
						</span>
					)}

					{!isEnded && event.isLive && (
						<span className="inline-flex items-center gap-1 bg-red-600 text-white text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full animate-pulse shadow-md">
							LIVE
						</span>
					)}
				</div>
			</div>

			<div className="p-5 flex-1 flex flex-col justify-between">
				<div>
					<h3 className="font-bold text-base text-slate-800 group-hover:text-cyan-600 transition-colors duration-200 line-clamp-2 leading-snug mb-3">
						{event.title}
					</h3>

					<div className="space-y-2 mb-4 text-xs font-semibold text-slate-600 border-b border-slate-200/50 pb-4">
						<div className="flex items-center gap-2">
							<Calendar size={12} className="text-cyan-600" />
							<span>
								{new Date(event.date).toLocaleDateString()}
							</span>
						</div>
						<div className="flex items-center gap-2">
							<Clock size={12} className="text-cyan-600" />
							<span>{event.time}</span>
						</div>
						<div className="flex items-center gap-2">
							{event.mode === "Online" ? (
								<Video size={12} className="text-cyan-600" />
							) : (
								<MapPin size={12} className="text-cyan-600" />
							)}
							<span className="truncate">{event.location}</span>
						</div>
					</div>

					{isRejected && event.rejectionReason && (
						<div className="mb-4 text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200 p-3 rounded-2xl leading-relaxed">
							<span className="font-bold block mb-0.5">Rejection Reason:</span>
							{event.rejectionReason}
						</div>
					)}

					<div className="flex justify-between items-center text-xs font-bold text-slate-700 bg-slate-400/60 px-3 py-2 rounded-xl border border-slate-200/50 mb-4">
						<span>Registered:</span>
						<span>
							{event.registeredCount} / {event.maxCapacity || event.capacity || 100}{" "}
							Capacity
						</span>
					</div>
				</div>

				<div className="space-y-2.5 pt-2 border-t border-slate-200/50">
					<div className="grid grid-cols-2 gap-2">
						<button
							onClick={() => navigate(`/events/${event.id}`)}
							className="py-2.5 rounded-xl border border-slate-400/60 hover:bg-slate-50 text-slate-700 text-xs font-bold transition-all duration-200 cursor-pointer flex items-center justify-center gap-1"
						>
							<Eye size={12} className="text-cyan-600" />
							Details
						</button>

						{isPending ? (
							<button
								disabled
								className="py-2.5 rounded-xl bg-slate-100 border border-slate-200 text-slate-400 text-xs font-extrabold cursor-not-allowed select-none flex items-center justify-center"
							>
								Waiting Approval
							</button>
						) : isRejected ? (
							<button
								disabled
								className="py-2.5 rounded-xl bg-red-100 border border-red-200 text-red-500 text-xs font-extrabold cursor-not-allowed select-none flex items-center justify-center"
							>
								Rejected
							</button>
						) : !event.isPosted ? (
							<button
								onClick={() => navigate(`/events/${event.id}`)}
								className="py-2.5 rounded-xl bg-linear-to-r from-cyan-500 to-indigo-500 hover:from-cyan-400 hover:to-indigo-400 text-slate-950 font-black text-xs transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] cursor-pointer flex items-center justify-center gap-1 shadow-[0_0_15px_rgba(6,182,212,0.2)] animate-pulse"
							>
								<Sparkles size={12} className="text-slate-950" />
								Post Now
							</button>
						) : isEnded ? (
							<button
								onClick={handleDelete}
								className="py-2.5 rounded-xl border bg-linear-to-r from-red-500 to-rose-600 border-red-400 hover:bg-red-50 text-white text-xs font-bold transition-all duration-200 cursor-pointer flex items-center justify-center gap-1"
							>
								<Trash2 size={12} className="text-white" />
								Delete Event
							</button>
						) : (
							<button
								onClick={handleShare}
								className="py-2.5 rounded-xl border bg-linear-to-r from-cyan-500 to-indigo-500 border-slate-200 hover:bg-slate-50 text-black text-xs font-bold transition-all duration-200 cursor-pointer flex items-center justify-center gap-1"
							>
								<Share2 size={12} className="text-black" />
								Share Event
							</button>
						)}
					</div>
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
	onEdit = () => { },
	onGoLive = () => { },
	onPost = () => { },
	statusFilter = "all",
}) {
	const navigate = useNavigate();

	if (loading) {
		return (
			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
				{[1, 2, 3, 4, 5, 6].map((i) => (
					<div
						key={i}
						className="bg-white/30 border border-white/35 rounded-3xl h-96 flex flex-col"
					>
						<div className="h-48 w-full bg-slate-200/50 rounded-t-3xl" />
						<div className="p-5 flex-1 flex flex-col justify-between">
							<div className="space-y-3">
								<div className="h-6 w-3/4 bg-slate-200/60 rounded-lg" />
								<div className="h-4 w-1/2 bg-slate-200/60 rounded-lg" />
								<div className="h-4 w-5/6 bg-slate-200/60 rounded-lg" />
							</div>
							<div className="h-10 bg-slate-200/60 rounded-xl" />
						</div>
					</div>
				))}
			</div>
		);
	}

	if (!events || events.length === 0) {
		return (
			<div className="flex flex-col items-center justify-center py-20 px-4 bg-white/40 backdrop-blur-2xl border border-white/40 rounded-3xl text-center max-w-2xl mx-auto shadow-sm">
				<div className="h-16 w-16 rounded-full bg-cyan-500/10 flex items-center justify-center text-cyan-600 mb-5 animate-bounce-slow">
					<CalendarX size={32} />
				</div>
				<h3 className="text-2xl font-black text-slate-800 tracking-tight mb-2">
					{isManagementView
						? "No events created yet"
						: "No events found"}
				</h3>
				<p className="text-slate-600 text-sm max-w-sm leading-relaxed mb-6 font-semibold">
					{isManagementView
						? statusFilter === "all"
							? "Start by creating your first event to connect with students and other alumni."
							: `You have no events matching the status "${statusFilter}".`
						: "We couldn't find any events matching your selected criteria. Try adjusting your search query or filters."}
				</p>
				{isAlumni && (
					<button
						onClick={() => navigate("/create-event")}
						className="inline-flex items-center gap-2 bg-linear-to-r from-cyan-500 to-indigo-500 hover:from-cyan-400 hover:to-indigo-400 text-slate-950 px-6 py-3 rounded-full font-extrabold text-sm shadow-[0_0_20px_rgba(6,182,212,0.2)] hover:scale-105 transition-all cursor-pointer"
					>
						<Plus size={16} />
						Create Event
					</button>
				)}
			</div>
		);
	}

	if (isManagementView) {
		return (
			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
				{events.map((event) => (
					<div key={event.id}>
						<MyEventCard
							event={event}
							onEdit={onEdit}
							onGoLive={onGoLive}
							onPost={onPost}
						/>
					</div>
				))}
			</div>
		);
	}

	const liveEvents = events.filter((e) => e.isLive);
	const upcomingEvents = events.filter((e) => !e.isLive);

	return (
		<div className="space-y-10">
			{liveEvents.length > 0 && (
				<div className="space-y-6">
					<div className="flex items-center gap-3">
						<span className="h-2.5 w-2.5 rounded-full bg-red-500 animate-pulse shadow-[0_0_8px_#ef4444]" />
						<h2 className="text-2xl font-extrabold text-red-600 tracking-tight flex items-center gap-2">
							Live Events
						</h2>
					</div>
					<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
						{liveEvents.map((event) => (
							<div key={event.id}>
								<EventCard event={event} />
							</div>
						))}
					</div>
				</div>
			)}

			{upcomingEvents.length > 0 && (
				<div className="space-y-6">
					<h2 className="text-2xl font-extrabold text-blue-900 tracking-tight flex items-center gap-2">
						Upcoming Events
					</h2>
					<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
						{upcomingEvents.map((event) => (
							<div key={event.id}>
								<EventCard event={event} />
							</div>
						))}
					</div>
				</div>
			)}
		</div>
	);
}
