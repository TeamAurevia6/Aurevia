import { useState } from 'react';
import { Bell, CheckCheck, Trash2, X, AlertTriangle } from 'lucide-react';

/**
 * NotificationHeader — Glass morphic header card with title, subtitle,
 * Mark All Read, and Clear All buttons.
 *
 * Props:
 *   unreadCount   – number of unread notifications
 *   totalCount    – total notification count
 *   onMarkAllRead – () => void
 *   onClearAll    – () => void
 */
export default function NotificationHeader({
	unreadCount,
	totalCount,
	onMarkAllRead,
	onClearAll,
}) {
	const [showClearModal, setShowClearModal] = useState(false);
	const [processing, setProcessing] = useState(null);

	const handleMarkAllRead = async () => {
		if (processing) return;
		setProcessing('markAll');
		try {
			await onMarkAllRead?.();
		} finally {
			setProcessing(null);
		}
	};

	const handleClearAll = async () => {
		if (processing) return;
		setProcessing('clearAll');
		try {
			await onClearAll?.();
			setShowClearModal(false);
		} finally {
			setProcessing(null);
		}
	};

	return (
		<>
			<div className="relative bg-white/60 backdrop-blur-xl border border-white/40 rounded-2xl p-5 sm:p-6 shadow-sm">
				{/* Subtle gradient accent */}
				<div className="absolute inset-0 rounded-2xl bg-linear-to-br from-cyan-50/30 via-transparent to-blue-50/20 pointer-events-none" />

				<div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
					{/* Left — Title & subtitle */}
					<div className="flex items-start gap-3">
						<div className="w-10 h-10 rounded-xl bg-linear-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-md shadow-cyan-500/20 shrink-0">
							<Bell className="size-5 text-white" />
						</div>
						<div>
							<div className="flex items-center gap-2">
								<h1 className="text-xl font-bold text-gray-900">
									Notifications
								</h1>
								{unreadCount > 0 && (
									<span className="inline-flex items-center justify-center px-2 py-0.5 rounded-full text-xs font-semibold bg-linear-to-r from-cyan-500 to-blue-500 text-white shadow-sm">
										{unreadCount > 99 ? '99+' : unreadCount}
									</span>
								)}
							</div>
							<p className="text-sm text-gray-500 mt-0.5">
								Stay updated with your connections, comments, events and activity.
							</p>
						</div>
					</div>

					{/* Right — Action buttons */}
					<div className="flex items-center gap-2 shrink-0">
						<button
							onClick={handleMarkAllRead}
							disabled={unreadCount === 0 || !!processing}
							className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-cyan-700 bg-white/60 backdrop-blur-sm border border-cyan-200/40 hover:bg-cyan-50/60 hover:text-cyan-800 shadow-sm transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
						>
							{processing === 'markAll' ? (
								<span className="w-3.5 h-3.5 border-2 border-cyan-300 border-t-cyan-600 rounded-full animate-spin" />
							) : (
								<CheckCheck className="size-3.5" />
							)}
							<span className="hidden sm:inline">Mark All Read</span>
							<span className="sm:hidden">Read All</span>
						</button>
						<button
							onClick={() => setShowClearModal(true)}
							disabled={totalCount === 0 || !!processing}
							className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-red-600 bg-white/60 backdrop-blur-sm border border-red-200/40 hover:bg-red-50/60 hover:text-red-700 shadow-sm transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
						>
							<Trash2 className="size-3.5" />
							<span className="hidden sm:inline">Clear All</span>
							<span className="sm:hidden">Clear</span>
						</button>
					</div>
				</div>
			</div>

			{/* ── Confirmation Modal ────────────────────────────────────── */}
			{showClearModal && (
				<div className="fixed inset-0 z-100 flex items-center justify-center">
					{/* Backdrop */}
					<div
						className="absolute inset-0 bg-black/40 backdrop-blur-sm"
						onClick={() => setShowClearModal(false)}
					/>

					{/* Modal */}
					<div className="relative w-full max-w-sm mx-4 bg-white/80 backdrop-blur-2xl border border-white/50 rounded-2xl shadow-2xl p-6 animate-in fade-in zoom-in-95 duration-200">
						<button
							onClick={() => setShowClearModal(false)}
							className="absolute top-3 right-3 p-1.5 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
							aria-label="Close"
						>
							<X className="size-4 text-gray-400" />
						</button>

						<div className="flex flex-col items-center text-center">
							<div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center mb-4">
								<AlertTriangle className="size-6 text-red-500" />
							</div>
							<h3 className="text-lg font-semibold text-gray-900">
								Clear All Notifications
							</h3>
							<p className="text-sm text-gray-500 mt-2 leading-relaxed">
								This will permanently remove all your notifications. This action cannot be undone.
							</p>
						</div>

						<div className="flex items-center gap-3 mt-6">
							<button
								onClick={() => setShowClearModal(false)}
								className="flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 transition-colors cursor-pointer"
							>
								Cancel
							</button>
							<button
								onClick={handleClearAll}
								disabled={!!processing}
								className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-linear-to-r from-red-500 to-rose-500 hover:from-red-600 hover:to-rose-600 shadow-sm hover:shadow-md transition-all duration-200 disabled:opacity-50 cursor-pointer"
							>
								{processing === 'clearAll' ? (
									<span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
								) : (
									<Trash2 className="size-4" />
								)}
								Clear All
							</button>
						</div>
					</div>
				</div>
			)}
		</>
	);
}
