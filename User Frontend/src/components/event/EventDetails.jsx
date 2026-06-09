import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
	ArrowLeft,
	Calendar,
	Clock,
	MapPin,
	Video,
	FileText,
	CheckCircle2,
	Share2,
	Users,
	ExternalLink,
	CalendarClock,
	UserCheck,
	Edit,
	Trash2,
	Radio,
	Sparkles,
} from "lucide-react";
import { useEvents } from '../../context/EventContext';
import { isJoinButtonEnabled } from "../../lib/eventHelpers";
import { getCurrentUser } from "../../services/authService";
import EventForm from "./EventForm";

/* ==========================================
   CapacityBadge (local simple version)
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
   AgendaTimeline Component
   ========================================== */
function AgendaTimeline({ agenda }) {
	if (!agenda || agenda.length === 0) {
		return (
			<div className="bg-white/5 border border-white/10 rounded-2xl p-6 text-center text-gray-400 text-sm font-medium">
				No agenda timeline specified for this event.
			</div>
		);
	}

	return (
		<div className="relative border-l border-white/10 pl-6 ml-3 space-y-8 py-2">
			{agenda.map((item, index) => (
				<div key={index} className="relative group">
					<div className="absolute -left-[31px] top-1 h-4 w-4 rounded-full bg-slate-900 border-2 border-cyan-400 group-hover:scale-125 transition-transform duration-200 flex items-center justify-center">
						<div className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-ping group-hover:block hidden" />
					</div>

					<div className="bg-white/5 border border-white/10 rounded-2xl p-4 hover:bg-white/10 transition-colors duration-200">
						<span className="flex items-center gap-1.5 text-cyan-300 font-bold text-xs uppercase tracking-wider mb-1">
							<Clock size={12} />
							{item.time}
						</span>
						<p className="text-gray-300 text-sm leading-relaxed font-semibold">
							{item.description}
						</p>
					</div>
				</div>
			))}
		</div>
	);
}

/* ==========================================
   HostCard Component
   ========================================== */
function HostCard({ user }) {
	const navigate = useNavigate();

	if (!user) return null;

	const handleProfileClick = () => {
		if (user.id) {
			navigate(`/profile/${user.id}`);
		}
	};

	return (
		<div
			onClick={handleProfileClick}
			className="flex items-center gap-3 bg-white/5 border border-white/10 p-3.5 rounded-2xl hover:bg-white/10 hover:border-cyan-500/30 transition-all duration-300 cursor-pointer group"
		>
			<div className="h-10 w-10 rounded-full bg-linear-to-br from-cyan-400 to-indigo-500 text-slate-950 font-bold flex items-center justify-center select-none group-hover:scale-105 transition-transform duration-200">
				{user.avatar ? (
					<img src={user.avatar} alt={user.name} className="h-full w-full rounded-full object-cover" />
				) : (
					user.name.charAt(0)
				)}
			</div>
			<div className="overflow-hidden text-left">
				<h5 className="font-bold text-sm text-white group-hover:text-cyan-300 transition-colors duration-200 truncate">
					{user.name}
				</h5>
				<span className="text-xs text-gray-400 flex items-center gap-1 mt-0.5 leading-none">
					<UserCheck size={10} className="text-cyan-400" />
					{user.role || 'Host/Speaker'}
				</span>
			</div>
		</div>
	);
}

/* ==========================================
   MAIN EXPORT: EventDetails
   ========================================== */
export default function EventDetails({ event }) {
	const navigate = useNavigate();
	const {
		registeredEvents,
		registerForEvent,
		addToast,
		loading,
		postEvent,
		simulateApprove,
		deleteEvent,
		goLiveEvent,
	} = useEvents();

	const isRegistered = event ? registeredEvents.some((e) => e.id === event.id) : false;
	const isFull = event ? event.registeredCount >= event.maxCapacity : false;

	const [isClosed, setIsClosed] = useState(false);
	const [isEditOpen, setIsEditOpen] = useState(false);
	const [prevMeetingLink, setPrevMeetingLink] = useState(event?.meetingLink);
	const [meetingLinkInput, setMeetingLinkInput] = useState(
		event?.meetingLink || "",
	);
	const [currentTime, setCurrentTime] = useState(() => Date.now());
	const currentUser = getCurrentUser();
	const isCreator =
		event && currentUser && event.creatorId === currentUser.id;

	if (event?.meetingLink !== prevMeetingLink) {
		setPrevMeetingLink(event?.meetingLink);
		setMeetingLinkInput(event?.meetingLink || "");
	}

	useEffect(() => {
		const interval = setInterval(() => {
			setCurrentTime(Date.now());
		}, 1000);
		return () => clearInterval(interval);
	}, []);

	const isLiveButtonEnabled = () => {
		if (!event || !event.date) return false;
		try {
			const startTimeStr = event.time
				? event.time.split(" – ")[0]
				: "12:00 PM";
			const eventDateTime = new Date(`${event.date} ${startTimeStr}`);
			if (isNaN(eventDateTime.getTime())) return false;

			const diffMs = eventDateTime.getTime() - currentTime;
			return diffMs <= 10 * 60 * 1000;
		} catch {
			return false;
		}
	};

	const renderCreatorOptions = () => {
		const isPending = event.status === "pending";
		const isApproved = event.status === "approved" && !event.isPosted;
		const isPostedNotLive = event.isPosted && !event.isLive;
		const isLive = event.isLive;

		const handlePost = async () => {
			if (event.mode === "Online") {
				if (
					!meetingLinkInput ||
					!meetingLinkInput.trim().startsWith("http")
				) {
					addToast(
						"Please enter a valid Meeting Link URL before posting.",
						"error",
					);
					return;
				}
			}
			await postEvent(
				event.id,
				event.mode === "Online" ? meetingLinkInput.trim() : null,
			);
		};

		const handleGoLive = async () => {
			if (event.mode === "Online") {
				await goLiveEvent(event.id, event.meetingLink);
			} else {
				if (
					window.confirm(
						`Mark offline event "${event.title}" as Live?`,
					)
				) {
					await goLiveEvent(event.id);
				}
			}
		};

		const handleDelete = async () => {
			if (
				window.confirm(
					`Are you sure you want to delete "${event.title}"?`,
				)
			) {
				const res = await deleteEvent(event.id);
				if (res.success) {
					navigate("/events");
				}
			}
		};

		if (isPending) {
			return (
				<div className="space-y-3">
					<button
						disabled
						className="w-full py-3 rounded-2xl border border-white/5 bg-slate-800 text-gray-500 font-bold text-sm cursor-not-allowed flex items-center justify-center gap-1.5"
					>
						<Edit size={15} />
						Edit Event (Pending)
					</button>
					<button
						disabled
						className="w-full py-3 rounded-2xl border border-white/5 bg-slate-800 text-gray-500 font-bold text-sm cursor-not-allowed flex items-center justify-center gap-1.5"
					>
						<Trash2 size={15} />
						Delete Event (Pending)
					</button>
					<button
						disabled
						className="w-full py-3 rounded-2xl border border-white/5 bg-slate-800 text-gray-500 font-bold text-sm cursor-not-allowed flex items-center justify-center gap-1.5"
					>
						<Share2 size={15} />
						Share Event (Pending)
					</button>
					<button
						onClick={() => simulateApprove(event.id)}
						className="w-full py-3 rounded-2xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 font-black text-xs uppercase tracking-wider transition-colors cursor-pointer flex items-center justify-center gap-1.5"
					>
						<Sparkles size={14} />
						Simulate Admin Approval
					</button>
				</div>
			);
		}

		if (isApproved) {
			return (
				<div className="space-y-3">
					<button
						onClick={() => setIsEditOpen(true)}
						className="w-full py-3 rounded-2xl border border-white/10 hover:bg-white/5 text-gray-350 hover:text-white font-bold text-sm transition-colors cursor-pointer flex items-center justify-center gap-1.5"
					>
						<Edit size={15} className="text-cyan-400" />
						Edit Event
					</button>
					<button
						onClick={handleDelete}
						className="w-full py-3 rounded-2xl border border-white/10 hover:bg-red-500/10 hover:border-red-500/30 text-gray-355 hover:text-red-400 font-bold text-sm transition-colors cursor-pointer flex items-center justify-center gap-1.5"
					>
						<Trash2 size={15} className="text-red-400" />
						Delete Event
					</button>
					<button
						onClick={handleShare}
						className="w-full py-3 rounded-2xl border border-white/10 hover:bg-white/5 text-gray-350 hover:text-white font-bold text-sm transition-colors cursor-pointer flex items-center justify-center gap-1.5"
					>
						<Share2 size={15} className="text-cyan-400" />
						Share Event
					</button>

					{event.mode === "Online" && (
						<div className="space-y-1.5 pt-2 border-t border-white/5">
							<label className="block text-xs font-black uppercase tracking-wider text-gray-400">
								Meeting Link URL
							</label>
							<input
								type="text"
								value={meetingLinkInput}
								onChange={(e) =>
									setMeetingLinkInput(e.target.value)
								}
								placeholder="https://meet.google.com/..."
								className="w-full bg-slate-950 border border-white/10 rounded-xl py-2.5 px-3.5 text-xs font-medium text-white placeholder:text-gray-650 focus:outline-none focus:border-cyan-500/30"
							/>
						</div>
					)}

					<button
						onClick={handlePost}
						className="w-full py-3.5 rounded-2xl bg-linear-to-r from-cyan-500 to-indigo-500 hover:from-cyan-400 hover:to-indigo-400 text-slate-950 font-black text-sm transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] cursor-pointer shadow-[0_4px_20px_rgba(6,182,212,0.25)] flex items-center justify-center gap-1.5"
					>
						<Sparkles size={16} />
						Post Event
					</button>
				</div>
			);
		}

		if (isPostedNotLive) {
			const liveEnabled = isLiveButtonEnabled();
			return (
				<div className="space-y-3">
					<button
						onClick={() => setIsEditOpen(true)}
						className="w-full py-3 rounded-2xl border border-white/10 hover:bg-white/5 text-gray-350 hover:text-white font-bold text-sm transition-colors cursor-pointer flex items-center justify-center gap-1.5"
					>
						<Edit size={15} className="text-cyan-400" />
						Edit Event
					</button>
					<button
						onClick={handleDelete}
						className="w-full py-3 rounded-2xl border border-white/10 hover:bg-red-500/10 hover:border-red-500/30 text-gray-355 hover:text-red-400 font-bold text-sm transition-colors cursor-pointer flex items-center justify-center gap-1.5"
					>
						<Trash2 size={15} className="text-red-400" />
						Delete Event
					</button>
					<button
						onClick={handleShare}
						className="w-full py-3 rounded-2xl border border-white/10 hover:bg-white/5 text-gray-350 hover:text-white font-bold text-sm transition-colors cursor-pointer flex items-center justify-center gap-1.5"
					>
						<Share2 size={15} className="text-cyan-400" />
						Share Event
					</button>
					<button
						onClick={handleGoLive}
						disabled={!liveEnabled}
						className={`w-full py-3.5 rounded-2xl font-black text-sm transition-all duration-300 flex items-center justify-center gap-1.5 cursor-pointer ${
							liveEnabled
								? "bg-linear-to-r from-red-600 to-rose-600 hover:from-red-550 hover:to-rose-500 text-white hover:scale-[1.02] active:scale-[0.98] shadow-[0_4px_20px_rgba(239,68,68,0.25)]"
								: "bg-slate-800 border border-slate-700 text-gray-500 cursor-not-allowed select-none"
						}`}
					>
						<Radio
							size={16}
							className={liveEnabled ? "animate-pulse" : ""}
						/>
						Live Event
					</button>
				</div>
			);
		}

		if (isLive) {
			return (
				<div className="space-y-3">
					<div className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-red-500/10 border border-red-500/25 text-red-400 text-sm font-black select-none">
						<Radio size={16} className="animate-pulse" />
						Event is Live
					</div>
					<button
						onClick={handleShare}
						className="w-full py-3 rounded-2xl border border-white/10 hover:bg-white/5 text-gray-350 hover:text-white font-bold text-sm transition-colors duration-200 cursor-pointer flex items-center justify-center gap-1.5"
					>
						<Share2 size={15} className="text-cyan-400" />
						Share Event
					</button>
				</div>
			);
		}

		return null;
	};

	useEffect(() => {
		if (!event) return;
		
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

	if (!event) return null;

	const formattedDate = new Date(event.date).toLocaleDateString('en-US', {
		weekday: 'long',
		month: 'long',
		day: 'numeric',
		year: 'numeric'
	});

	const handleRegister = async () => {
		await registerForEvent(event.id);
	};

	const handleShare = () => {
		const shareUrl = `${window.location.origin}/events/${event.id}`;
		navigator.clipboard.writeText(shareUrl);
		addToast('Event link copied to clipboard!', 'success');
	};

	const handleJoin = () => {
		if (event.mode === 'Online' && event.meetingLink) {
			window.open(event.meetingLink, '_blank', 'noopener,noreferrer');
		} else {
			addToast(`This is an offline event at ${event.location}`, 'success');
		}
	};

	return (
		<div className="space-y-8">
			{/* Back button */}
			<button
				onClick={() => navigate("/events")}
				className="inline-flex items-center gap-2 text-sm font-bold text-cyan-300 hover:text-white transition-colors cursor-pointer group"
			>
				<ArrowLeft
					size={16}
					className="group-hover:-translate-x-1 transition-transform"
				/>
				Back to Events
			</button>

			{/* Main Grid: Detail + Sidebar */}
			<div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
				{/* Left Column (Banner, Title, Agenda) */}
				<div className="lg:col-span-2 space-y-8">
					{/* Banner */}
					<div className="relative h-64 md:h-96 w-full rounded-3xl overflow-hidden border border-white/10 shadow-2xl">
						{event.bannerImage ? (
							<img
								src={event.bannerImage}
								alt={event.title}
								className="h-full w-full object-cover"
							/>
						) : (
							<div className="h-full w-full bg-linear-to-br from-cyan-900 via-indigo-950 to-slate-900 flex items-center justify-center">
								<span className="font-extrabold text-3xl text-cyan-400 opacity-60 tracking-wider">
									AUREVIA
								</span>
							</div>
						)}

						<div className="absolute top-4 left-4 z-10 flex gap-2">
							{event.isLive && (
								<span className="inline-flex items-center gap-1 bg-red-600 text-white text-xs font-black uppercase tracking-widest px-3 py-1 rounded-full animate-pulse shadow-md">
									<span className="h-1.5 w-1.5 bg-white rounded-full animate-ping" />
									LIVE
								</span>
							)}
							<span
								className={`inline-flex items-center gap-1 text-xs font-black uppercase tracking-wider px-3 py-1 rounded-full shadow-md ${
									event.mode === "Online"
										? "bg-cyan-400 text-slate-955"
										: "bg-indigo-650 text-white"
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

					{/* Title and Metadata */}
					<div className="space-y-4">
						<h1 className="text-3xl md:text-4xl font-black text-white tracking-tight leading-tight text-left">
							{event.title}
						</h1>

						<div className="grid grid-cols-1 md:grid-cols-3 gap-4 py-6 border-y border-white/10 text-sm font-semibold text-gray-300">
							<div className="flex items-start gap-3 text-left">
								<div className="p-2 rounded-lg bg-cyan-500/10 text-cyan-400 mt-0.5">
									<Calendar size={18} />
								</div>
								<div>
									<h4 className="text-xs font-black uppercase tracking-wider text-gray-400 mb-0.5">
										Date
									</h4>
									<p>{formattedDate}</p>
								</div>
							</div>

							<div className="flex items-start gap-3 text-left">
								<div className="p-2 rounded-lg bg-cyan-500/10 text-cyan-400 mt-0.5">
									<Clock size={18} />
								</div>
								<div>
									<h4 className="text-xs font-black uppercase tracking-wider text-gray-400 mb-0.5">
										Time
									</h4>
									<p>{event.time}</p>
								</div>
							</div>

							<div className="flex items-start gap-3 text-left">
								<div className="p-2 rounded-lg bg-cyan-500/10 text-cyan-400 mt-0.5 shrink-0">
									{event.mode === "Online" ? (
										<Video size={18} />
									) : (
										<MapPin size={18} />
									)}
								</div>
								<div className="overflow-hidden">
									<h4 className="text-xs font-black uppercase tracking-wider text-gray-400 mb-0.5">
										Location
									</h4>
									<p className="truncate">{event.location}</p>
								</div>
							</div>
						</div>
					</div>

					{/* Description */}
					<div className="space-y-3 bg-white/5 border border-white/10 p-6 rounded-3xl shadow-sm text-left">
						<h3 className="text-lg font-bold text-white flex items-center gap-2">
							<FileText size={18} className="text-cyan-400" />
							About this Event
						</h3>
						<p className="text-gray-300 text-sm leading-relaxed font-medium whitespace-pre-line">
							{event.description || event.about}
						</p>
					</div>

					{/* Capacity */}
					<div className="space-y-3 p-6 bg-slate-900 border border-white/10 rounded-3xl text-left">
						<h3 className="text-lg font-bold text-white">
							Event Registration Capacity
						</h3>
						<CapacityBadge
							registered={event.registeredCount}
							capacity={event.maxCapacity}
						/>
					</div>

					{/* Agenda */}
					<div className="space-y-6 text-left">
						<h3 className="text-xl font-bold text-white border-l-4 border-cyan-400 pl-3 leading-none">
							Event Agenda
						</h3>
						<AgendaTimeline agenda={event.agenda} />
					</div>
				</div>

				{/* Right Column (Access Options & Hosts) */}
				<div className="lg:col-span-1 space-y-6">
					{/* Registration card */}
					<div className="bg-slate-900 border border-white/10 rounded-3xl p-6 shadow-xl space-y-4 text-left">
						<h3 className="text-lg font-black text-white flex items-center gap-2">
							<CalendarClock
								size={18}
								className="text-cyan-400"
							/>
							Access Options
						</h3>

						<div className="space-y-3">
							{isCreator ? (
								renderCreatorOptions()
							) : (
								<>
									{isRegistered ? (
										<>
											<div className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-sm font-black select-none">
												<CheckCircle2 size={16} />
												You Are Registered
											</div>
											{event.mode === "Online" ? (
												<button
													onClick={handleJoin}
													disabled={
														!isJoinButtonEnabled(
															event,
														)
													}
													className={`w-full py-3.5 rounded-2xl font-black text-sm transition-all duration-300 flex items-center justify-center gap-1.5 cursor-pointer ${
														isJoinButtonEnabled(
															event,
														)
															? "bg-linear-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 hover:scale-[1.02] active:scale-[0.98] shadow-[0_4px_20px_rgba(16,185,129,0.25)]"
															: "bg-slate-800 border border-slate-700 text-gray-500 cursor-not-allowed select-none"
													}`}
												>
													<Video size={16} />
													Join Now
													{isJoinButtonEnabled(
														event,
													) && (
														<ExternalLink
															size={12}
														/>
													)}
												</button>
											) : (
												<div className="w-full p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/25 text-indigo-300 text-sm font-semibold flex flex-col gap-1.5">
													<span className="text-xs font-black uppercase tracking-wider text-gray-400 flex items-center gap-1">
														<MapPin
															size={12}
															className="text-cyan-400"
														/>
														Event Location Details
													</span>
													<p className="text-white text-sm font-medium mt-1 leading-relaxed">
														{event.location}
													</p>
												</div>
											)}
										</>
									) : isClosed ? (
										<button
											disabled
											className="w-full py-3.5 rounded-2xl bg-slate-800 border border-slate-700 text-gray-500 text-sm font-black cursor-not-allowed select-none"
										>
											Registration Closed
										</button>
									) : isFull ? (
										<button
											disabled
											className="w-full py-3.5 rounded-2xl bg-slate-800 border border-slate-700 text-gray-500 text-sm font-black cursor-not-allowed select-none"
										>
											Event is Full
										</button>
									) : (
										<button
											onClick={handleRegister}
											disabled={loading}
											className="w-full py-3.5 rounded-2xl bg-linear-to-r from-cyan-500 to-indigo-500 hover:from-cyan-400 hover:to-indigo-400 text-slate-950 font-black text-sm transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] cursor-pointer shadow-[0_4px_20px_rgba(6,182,212,0.25)]"
										>
											Register for Event
										</button>
									)}

									<button
										onClick={handleShare}
										className="w-full py-3 rounded-2xl border border-white/10 hover:bg-white/5 text-gray-350 hover:text-white font-bold text-sm transition-colors duration-200 cursor-pointer flex items-center justify-center gap-1.5"
									>
										<Share2 size={15} />
										Share Event
									</button>
								</>
							)}
						</div>
					</div>

					{/* Hosts and Speakers */}
					<div className="bg-slate-900 border border-white/10 rounded-3xl p-6 shadow-xl space-y-6 text-left">
						<h3 className="text-lg font-black text-white flex items-center gap-2 border-b border-white/5 pb-3">
							<Users size={18} className="text-cyan-400" />
							Hosts & Speakers
						</h3>

						{event.hosts && event.hosts.length > 0 && (
							<div className="space-y-3">
								<h4 className="text-xs font-black uppercase tracking-wider text-gray-400">
									Hosts
								</h4>
								<div className="space-y-2.5">
									{event.hosts.map((host) => (
										<HostCard key={host.id} user={host} />
									))}
								</div>
							</div>
						)}

						{event.speakers && event.speakers.length > 0 && (
							<div className="space-y-3 pt-2">
								<h4 className="text-xs font-black uppercase tracking-wider text-gray-400">
									Speakers
								</h4>
								<div className="space-y-2.5">
									{event.speakers.map((speaker) => (
										<HostCard
											key={speaker.id}
											user={speaker}
										/>
									))}
								</div>
							</div>
						)}
					</div>
				</div>
			</div>
			{/* Edit Event Details Modal */}
			{isEditOpen && (
				<EventForm
					event={event}
					isModal={true}
					onClose={() => setIsEditOpen(false)}
				/>
			)}
		</div>
	);
}
