import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useEvents } from '../context/EventContext';
import Sidebar from '../components/layout/Sidebar';
import ApprovalActionBar from '../components/eventApproval/ApprovalActionBar';
import RejectEventModal from '../components/eventApproval/RejectEventModal';
import {
	ArrowLeft,
	Calendar,
	Clock,
	MapPin,
	Video,
	Users,
	FileText,
	UserCheck
} from 'lucide-react';

const getInitials = (name) => {
	if (!name) return 'A';
	const parts = name.trim().split(/\s+/);
	if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
	return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

/* ==========================================
   Local CapacityBadge Component
   ========================================== */
function CapacityBadge({ registered, capacity }) {
	const ratio = capacity > 0 ? (registered / capacity) * 100 : 0;
	let colorClass = "text-emerald-400 bg-emerald-500/10 border-emerald-500/20";
	let progressColor = "bg-emerald-500";

	if (ratio >= 95) {
		colorClass = "text-rose-400 bg-rose-500/10 border-rose-500/20";
		progressColor = "bg-rose-500";
	} else if (ratio >= 75) {
		colorClass = "text-amber-400 bg-amber-500/10 border-amber-500/20";
		progressColor = "bg-amber-500";
	}

	return (
		<div className="flex flex-col gap-2 w-full select-none">
			<div className={`inline-flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-bold border ${colorClass}`}>
				<span className="flex items-center gap-1.5">
					<Users size={13} />
					Capacity: {registered} / {capacity}
				</span>
				<span>{Math.round(ratio)}% Full</span>
			</div>
			<div className="h-2 w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
				<div
					className={`h-full rounded-full transition-all duration-500 ${progressColor}`}
					style={{ width: `${Math.min(ratio, 100)}%` }}
				/>
			</div>
		</div>
	);
}

/* ==========================================
   Local AgendaTimeline Component
   ========================================== */
function AgendaTimeline({ agenda }) {
	if (!agenda || agenda.length === 0) {
		return (
			<div className="bg-[#0f172a]/20 border border-white/5 rounded-2xl p-6 text-center text-slate-400 text-xs font-semibold select-none">
				No agenda timeline specified for this event.
			</div>
		);
	}

	return (
		<div className="relative border-l border-purple-500/40 pl-6 ml-3 space-y-6 py-2 select-none">
			{agenda.map((item, index) => (
				<div key={index} className="relative group">
					<div className="absolute -left-[30px] top-1.5 h-4.5 w-4.5 rounded-full bg-slate-900 border-2 border-purple-500 flex items-center justify-center shadow-md">
						<div className="h-1.5 w-1.5 rounded-full bg-purple-400" />
					</div>

					<div className="bg-slate-900/40 border border-white/5 rounded-2xl p-4 hover:border-white/15 hover:bg-slate-800/40 hover:shadow-[0_0_20px_rgba(168,85,247,0.05)] transition-all duration-305">
						<span className="flex items-center gap-1.5 text-purple-400 font-bold text-xs uppercase tracking-wider mb-1">
							<Clock size={12} />
							{item.time}
						</span>
						<p className="text-slate-200 text-sm leading-relaxed font-semibold">
							{item.description}
						</p>
					</div>
				</div>
			))}
		</div>
	);
}

/* ==========================================
   Local HostCard Component
   ========================================== */
function HostCard({ user }) {
	if (!user) return null;

	return (
		<div className="flex items-center gap-3 bg-slate-900/30 border border-white/5 p-3 rounded-2xl hover:bg-slate-850/40 hover:border-white/10 transition-all duration-300 select-none">
			<div className="h-10 w-10 rounded-full bg-linear-to-br from-purple-500/30 to-indigo-500/30 text-white font-bold flex items-center justify-center border border-white/15">
				{user.avatar ? (
					<img src={user.avatar} alt={user.name} className="h-full w-full rounded-full object-cover" />
				) : (
					user.name.charAt(0)
				)}
			</div>
			<div className="overflow-hidden text-left">
				<h5 className="font-bold text-sm text-slate-200 truncate">
					{user.name}
				</h5>
				<span className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5 leading-none">
					<UserCheck size={10} className="text-purple-400" />
					{user.role || 'Host/Speaker'}
				</span>
			</div>
		</div>
	);
}

/* ==========================================
   MAIN EXPORT: EventApprovalDetailsPage
   ========================================== */
export default function EventApprovalDetailsPage() {
	const { id } = useParams();
	const navigate = useNavigate();
	const { selectedEvent, loadEventById, approveEvent, rejectEvent, loading } = useEvents();

	const [rejectModalOpen, setRejectModalOpen] = useState(false);
	const [isSubmitting, setIsSubmitting] = useState(false);

	useEffect(() => {
		if (id) {
			loadEventById(id);
		}
	}, [id, loadEventById]);

	if (loading && !selectedEvent) {
		return (
			<div className="min-h-screen bg-[#02040a] text-slate-100 flex flex-col lg:flex-row relative">
				<Sidebar activeTab="events" />
				<main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 flex items-center justify-center">
					<div className="flex flex-col items-center gap-4 animate-pulse">
						<div className="h-10 w-10 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
						<p className="text-slate-400 text-sm font-semibold">Loading event details...</p>
					</div>
				</main>
			</div>
		);
	}

	if (!selectedEvent) {
		return (
			<div className="min-h-screen bg-[#02040a] text-slate-100 flex flex-col lg:flex-row relative">
				<Sidebar activeTab="events" />
				<main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 flex flex-col items-center justify-center p-6 text-center select-none">
					<h3 className="text-2xl font-black text-white mb-2">Event Not Found</h3>
					<p className="text-slate-400 text-sm max-w-sm mb-6 font-semibold">
						The event details could not be found or the event may have been deleted.
					</p>
					<button
						onClick={() => navigate('/admin/event-approval')}
						className="inline-flex items-center gap-2 bg-white/5 border border-white/10 hover:bg-white/10 px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer text-slate-200"
					>
						<ArrowLeft size={14} />
						Back to Event Approvals
					</button>
				</main>
			</div>
		);
	}

	const formattedDate = new Date(selectedEvent.date).toLocaleDateString('en-US', {
		weekday: 'long',
		month: 'long',
		day: 'numeric',
		year: 'numeric'
	});

	const handleApprove = async () => {
		setIsSubmitting(true);
		const res = await approveEvent(selectedEvent.id);
		setIsSubmitting(false);
		if (res.success) {
			// Auto redirect back to list once action completes
			navigate('/admin/event-approval');
		}
	};

	const handleRejectConfirm = async (reason) => {
		setRejectModalOpen(false);
		setIsSubmitting(true);
		const res = await rejectEvent(selectedEvent.id, reason);
		setIsSubmitting(false);
		if (res.success) {
			navigate('/admin/event-approval');
		}
	};

	return (
		<div className="h-screen bg-[#02040a] text-slate-100 flex flex-col lg:flex-row relative overflow-hidden">
			{/* Ambient lighting effects */}
			<div className="absolute top-0 right-0 w-125 h-125 rounded-full bg-purple-500/5 blur-[150px] pointer-events-none" />
			<div className="absolute bottom-0 left-0 w-125 h-125 rounded-full bg-indigo-500/5 blur-[150px] pointer-events-none" />

			{/* Sidebar layout */}
			<Sidebar activeTab="events" />

			{/* Main detail panel */}
			<main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 md:pt-20 pt-20 lg:pt-8 flex flex-col gap-6 relative z-10 max-h-screen overflow-y-auto">
				{/* Back button */}
				<button
					onClick={() => navigate('/admin/event-approval')}
					className="flex items-center gap-1.5 text-slate-400 hover:text-white transition-colors cursor-pointer group text-sm font-bold w-fit"
				>
					<ArrowLeft
						size={16}
						className="group-hover:-translate-x-1 transition-transform"
					/>
					Back to Requests
				</button>

				{/* Primary columns */}
				<div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pb-10">
					{/* Left column - detailed breakdown */}
					<div className="lg:col-span-2 space-y-8">
						{/* Banner Image */}
						<div className="relative h-64 md:h-96 w-full rounded-3xl overflow-hidden border border-white/10 shadow-2xl select-none">
							{selectedEvent.bannerImage || selectedEvent.banner ? (
								<img
									src={selectedEvent.bannerImage || selectedEvent.banner}
									alt={selectedEvent.title}
									className="h-full w-full object-cover"
								/>
							) : (
								<div className="h-full w-full bg-gradient-to-br from-purple-500/20 via-indigo-500/20 to-[#030712]/40 flex items-center justify-center border-b border-white/5">
									<span className="font-extrabold text-3xl text-purple-400 opacity-60 tracking-wider">
										AUREVIA
									</span>
								</div>
							)}

							{/* Mode Badge overlay */}
							<div className="absolute top-4 left-4 z-10 flex gap-2">
								<span
									className={`inline-flex items-center gap-1 text-xs font-black uppercase tracking-wider px-3 py-1 rounded-full shadow-md backdrop-blur-md border ${selectedEvent.mode === "Online"
											? "bg-blue-500/10 text-blue-400 border-blue-500/25"
											: "bg-indigo-500/10 text-indigo-400 border-indigo-500/25"
										}`}
								>
									{selectedEvent.mode === "Online" ? <Video size={10} /> : <MapPin size={10} />}
									{selectedEvent.mode}
								</span>
							</div>
						</div>

						{/* Title and Metadata grid */}
						<div className="space-y-4 text-left">
							<h1 className="text-2xl md:text-3xl font-black text-white tracking-tight leading-tight">
								{selectedEvent.title}
							</h1>

							{/* Event proposer / Creator row */}
							<div className="flex items-center gap-3 bg-slate-900/40 border border-white/5 p-4.5 rounded-2xl w-full">
								<div className="size-11 rounded-full bg-linear-to-tr from-purple-500/30 to-indigo-500/30 flex items-center justify-center font-bold text-white border border-white/15">
									{selectedEvent.creator?.avatar ? (
										<img src={selectedEvent.creator.avatar} alt={selectedEvent.creatorName} className="size-full rounded-full object-cover" />
									) : (
										getInitials(selectedEvent.creatorName || selectedEvent.creator?.name)
									)}
								</div>
								<div>
									<span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Proposed By</span>
									<h4 className="text-sm font-extrabold text-white mt-0.5">
										{selectedEvent.creatorName || selectedEvent.creator?.name || 'Alumni'}
									</h4>
								</div>
							</div>

							<div className="grid grid-cols-1 md:grid-cols-3 gap-4 py-5 border-y border-white/10 text-sm font-semibold text-slate-300">
								{/* Date Block */}
								<div className="flex items-start gap-3">
									<div className="p-2 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/15 mt-0.5">
										<Calendar size={16} />
									</div>
									<div>
										<h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-0.5">
											Date
										</h4>
										<p className="text-white text-xs font-semibold">{formattedDate}</p>
									</div>
								</div>

								{/* Time Block */}
								<div className="flex items-start gap-3">
									<div className="p-2 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/15 mt-0.5">
										<Clock size={16} />
									</div>
									<div>
										<h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-0.5">
											Time
										</h4>
										<p className="text-white text-xs font-semibold">{selectedEvent.time}</p>
									</div>
								</div>

								{/* Location Block */}
								<div className="flex items-start gap-3 shrink-0 overflow-hidden">
									<div className="p-2 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/15 mt-0.5">
										{selectedEvent.mode === "Online" ? <Video size={16} /> : <MapPin size={16} />}
									</div>
									<div className="overflow-hidden">
										<h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-0.5">
											Location
										</h4>
										<p className="text-white text-xs font-semibold truncate" title={selectedEvent.location}>
											{selectedEvent.location}
										</p>
									</div>
								</div>
							</div>
						</div>

						{/* About Description Block */}
						<div className="space-y-3 bg-slate-900/20 border border-white/15 p-6 rounded-3xl text-left select-none">
							<h3 className="text-sm font-bold text-white flex items-center gap-2 uppercase tracking-wider border-b border-white/5 pb-2">
								<FileText size={16} className="text-purple-400" />
								About this Event
							</h3>
							<p className="text-slate-300 text-sm leading-relaxed font-semibold whitespace-pre-line">
								{selectedEvent.description || selectedEvent.about}
							</p>
						</div>

						{/* Rejection Reason (if rejected status) */}
						{selectedEvent.status === 'rejected' && selectedEvent.rejectionReason && (
							<div className="space-y-3 bg-rose-500/5 border border-rose-500/20 p-6 rounded-3xl text-left select-none animate-pulse">
								<h3 className="text-sm font-bold text-rose-400 flex items-center gap-2 uppercase tracking-wider border-b border-rose-500/10 pb-2">
									Rejection Reason
								</h3>
								<p className="text-rose-350 text-sm leading-relaxed font-semibold whitespace-pre-line text-rose-300">
									{selectedEvent.rejectionReason}
								</p>
							</div>
						)}

						{/* Event Agenda Timeline */}
						<div className="space-y-4 text-left">
							<h3 className="text-sm font-bold text-white border-l-4 border-purple-500 pl-3 uppercase tracking-wider select-none leading-none">
								Event Agenda
							</h3>
							<AgendaTimeline agenda={selectedEvent.agenda} />
						</div>
					</div>

					{/* Right column - hosts, speakers, capacity & actions */}
					<div className="lg:col-span-1 space-y-6">
						{/* Action Bar (Approve/Reject) */}
						<ApprovalActionBar
							status={selectedEvent.status}
							onApprove={handleApprove}
							onReject={() => setRejectModalOpen(true)}
							isSubmitting={isSubmitting}
						/>

						{/* Capacity Block */}
						<div className="space-y-4 p-5 bg-[#0f172a]/30 border border-white/10 rounded-3xl text-left">
							<h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 select-none">
								Event Registration Capacity
							</h3>
							<CapacityBadge
								registered={selectedEvent.registeredCount || 0}
								capacity={selectedEvent.maxCapacity || selectedEvent.capacity || 100}
							/>
						</div>

						{/* Hosts and Speakers listing */}
						<div className="bg-[#0f172a]/30 border border-white/10 rounded-3xl p-5 space-y-5 text-left">
							<h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 select-none border-b border-white/5 pb-2">
								Hosts & Speakers
							</h3>

							{selectedEvent.hosts && selectedEvent.hosts.length > 0 && (
								<div className="space-y-3">
									<h4 className="text-[10px] font-black uppercase tracking-wider text-slate-500 select-none">
										Hosts
									</h4>
									<div className="space-y-2.5">
										{selectedEvent.hosts.map((host) => (
											<HostCard key={host.id} user={host} />
										))}
									</div>
								</div>
							)}

							{selectedEvent.speakers && selectedEvent.speakers.length > 0 && (
								<div className="space-y-3 pt-2">
									<h4 className="text-[10px] font-black uppercase tracking-wider text-slate-500 select-none">
										Speakers
									</h4>
									<div className="space-y-2.5">
										{selectedEvent.speakers.map((speaker) => (
											<HostCard key={speaker.id} user={speaker} />
										))}
									</div>
								</div>
							)}
						</div>
					</div>
				</div>
			</main>

			{/* Rejection Modal overlay */}
			<RejectEventModal
				isOpen={rejectModalOpen}
				onClose={() => setRejectModalOpen(false)}
				onConfirm={handleRejectConfirm}
			/>
		</div>
	);
}
