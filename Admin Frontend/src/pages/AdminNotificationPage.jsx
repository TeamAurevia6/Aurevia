import { useAdminNotifications } from '../context/AdminNotificationContext';
import Sidebar from '../components/layout/Sidebar';
import NotificationTimelineGroup from '../components/notifications/NotificationTimelineGroup';
import ReportPostModal from '../components/notifications/ReportPostModal';
import ReportCommentModal from '../components/notifications/ReportCommentModal';
import { BellOff, CheckCheck, Trash2 } from 'lucide-react';

export default function AdminNotificationPage() {
	const { loading, markAllRead, clearAll, getGroupedNotifications } =
		useAdminNotifications();

	const grouped = getGroupedNotifications();
	const hasNotifications = Object.keys(grouped).length > 0;

	return (
		<div className='min-h-screen bg-[#02040a] text-slate-100 flex flex-col lg:flex-row relative'>
			{/* Dynamic gradient orbs for neon lighting effect */}
			<div className='absolute top-0 right-0 w-125 h-125 rounded-full bg-purple-500/5 blur-[150px] pointer-events-none' />
			<div className='absolute bottom-0 left-0 w-125 h-125 rounded-full bg-indigo-500/5 blur-[150px] pointer-events-none' />

			{/* Sidebar Layout */}
			<Sidebar activeTab='notifications' />

			{/* Main Content Feed Area */}
			<main className='flex-1 min-w-0 p-4 sm:p-6 lg:p-8 md:pt-20 pt-20 lg:pt-8 flex flex-col gap-6 relative z-10'>
				{/* Sticky Header with notifications info and actions */}
				<header className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-white/10 select-none'>
					<div>
						<h2 className='text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center gap-2.5'>
							Notifications
						</h2>
						<p className='text-xs text-slate-400 mt-1'>
							Monitor reports, moderation alerts and event
							requests.
						</p>
					</div>

					{/* Top Actions: Glass Morphic buttons */}
					{hasNotifications && !loading && (
						<div className='flex items-center gap-3'>
							<button
								onClick={markAllRead}
								className='flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-300 hover:text-white rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/20 transition-all duration-300 cursor-pointer shadow-[0_4px_12px_rgba(255,255,255,0.02)]'
							>
								<CheckCheck className='size-4 shrink-0' />
								<span>Mark All as Read</span>
							</button>
							<button
								onClick={clearAll}
								className='flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-rose-400 hover:text-rose-300 rounded-xl border border-rose-500/10 bg-rose-500/5 hover:bg-rose-500/10 hover:border-rose-500/20 transition-all duration-300 cursor-pointer shadow-[0_4px_12px_rgba(239,68,68,0.02)]'
							>
								<Trash2 className='size-4 shrink-0' />
								<span>Clear All</span>
							</button>
						</div>
					)}
				</header>

				{/* Notifications Feed Area */}
				<div className='flex-1'>
					{loading ? (
						// SKELETON LOADER CARDS (NO SPINNER)
						<div className='space-y-6'>
							{Array.from({ length: 4 }).map((_, idx) => (
								<div key={idx} className='space-y-3'>
									<div className='w-20 h-5 bg-white/5 rounded border border-white/5 animate-pulse' />
									<div className='space-y-4'>
										{[1, 2].map((i) => (
											<div
												key={i}
												className='flex gap-4 p-5 rounded-2xl border border-white/5 bg-slate-900/20 animate-pulse'
											>
												<div className='size-11 rounded-full bg-white/5 shrink-0' />
												<div className='flex-1 space-y-3'>
													<div className='flex gap-2 items-center'>
														<div className='w-28 h-4 bg-white/5 rounded' />
														<div className='w-16 h-3 bg-white/5 rounded' />
													</div>
													<div className='w-full h-3 bg-white/5 rounded' />
													<div className='w-3/4 h-3 bg-white/5 rounded' />
												</div>
											</div>
										))}
									</div>
								</div>
							))}
						</div>
					) : !hasNotifications ? (
						// EMPTY STATE DISPLAY
						<div className='flex flex-col items-center justify-center p-16 text-center rounded-3xl border border-white/10 bg-white/5 backdrop-blur-md shadow-2xl relative overflow-hidden my-6'>
							<div className='absolute -left-12 -top-12 w-32 h-32 rounded-full bg-purple-500/5 blur-2xl pointer-events-none' />
							<div className='w-16 h-16 rounded-full bg-purple-500/10 border border-purple-500/25 flex items-center justify-center text-purple-400 mb-5 shadow-[0_0_15px_rgba(168,85,247,0.1)]'>
								<BellOff className='w-8 h-8' />
							</div>
							<h3 className='text-lg font-bold text-white tracking-tight'>
								No notifications
							</h3>
							<p className='text-xs text-slate-400 mt-2 max-w-sm leading-relaxed'>
								You're all caught up.
							</p>
						</div>
					) : (
						// RENDER TIMELINE GROUPS AND CARDS
						<div className='space-y-8 max-h-[calc(100vh-220px)] overflow-y-auto px-1'>
							{Object.entries(grouped).map(([title, items]) => (
								<NotificationTimelineGroup
									key={title}
									title={title}
									notifications={items}
								/>
							))}
						</div>
					)}
				</div>

				{/* Modals for post/comment details */}
				<ReportPostModal />
				<ReportCommentModal />
			</main>
		</div>
	);
}
