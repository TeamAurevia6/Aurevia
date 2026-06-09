import SyncRequestCard from './SyncRequestCard';
import CommentNotificationCard from './CommentNotificationCard';
import NotificationCard from './NotificationCard';
import EmptyState from './EmptyState';

/**
 * formatRelativeTime — Formats a date string into relative time.
 *
 * Within 24h: "5m ago", "1h ago", "10h ago"
 * After 24h:  "1 day ago", "2 days ago", etc.
 */
function formatRelativeTime(dateStr) {
	const date = new Date(dateStr);
	const now = Date.now();
	const diffMs = now - date.getTime();

	const minutes = Math.floor(diffMs / 60000);
	const hours = Math.floor(diffMs / 3600000);
	const days = Math.floor(diffMs / 86400000);

	if (minutes < 1) return 'Just now';
	if (minutes < 60) return `${minutes}m ago`;
	if (hours < 24) return `${hours}h ago`;
	if (days === 1) return '1 day ago';
	return `${days} days ago`;
}

/**
 * groupNotificationsByDay — Groups notifications into timeline sections.
 *
 * Returns: [{ label: "Today", notifications: [...] }, ...]
 */
function groupNotificationsByDay(notifications) {
	const now = new Date();
	const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());

	const dayLabels = [
		'Today',
		'Yesterday',
		'2 Days Ago',
		'3 Days Ago',
		'4 Days Ago',
		'5 Days Ago',
		'6 Days Ago',
	];

	const groups = {};

	for (const notif of notifications) {
		const notifDate = new Date(notif.createdAt);
		const diffDays = Math.floor(
			(startOfToday.getTime() - new Date(notifDate.getFullYear(), notifDate.getMonth(), notifDate.getDate()).getTime()) / 86400000
		);

		let label;
		if (diffDays < 0 || diffDays === 0) {
			label = 'Today';
		} else if (diffDays >= 1 && diffDays <= 6) {
			label = dayLabels[diffDays];
		} else {
			label = 'Older';
		}

		if (!groups[label]) {
			groups[label] = [];
		}
		groups[label].push(notif);
	}

	// Maintain order: Today → Yesterday → ... → 6 Days Ago → Older
	const orderedLabels = [...dayLabels, 'Older'];
	return orderedLabels
		.filter((label) => groups[label]?.length > 0)
		.map((label) => ({
			label,
			notifications: groups[label],
		}));
}

/**
 * Skeleton Loader — Glass morphic skeleton for loading state.
 */
function SkeletonLoader() {
	return (
		<div className="space-y-4 py-2">
			{[1, 2, 3, 4, 5].map((i) => (
				<div
					key={i}
					className="flex items-start gap-3.5 p-4 rounded-2xl bg-white/40 backdrop-blur-xl border border-white/30 animate-pulse"
				>
					{/* Avatar skeleton */}
					<div className="w-11 h-11 rounded-full bg-gray-200/60 shrink-0" />
					{/* Content skeleton */}
					<div className="flex-1 space-y-2.5">
						<div className="h-3.5 bg-gray-200/50 rounded-lg w-2/3" />
						<div className="h-3 bg-gray-100/50 rounded-lg w-1/2" />
						<div className="h-2.5 bg-gray-100/40 rounded-lg w-1/4" />
					</div>
					{/* Button skeleton */}
					<div className="w-16 h-7 rounded-xl bg-gray-200/40 shrink-0" />
				</div>
			))}
		</div>
	);
}

/**
 * Error State — Friendly glass card with retry.
 */
function ErrorState({ onRetry }) {
	return (
		<div className="flex flex-col items-center justify-center py-20 px-6">
			<div className="w-16 h-16 rounded-full bg-red-50/80 flex items-center justify-center mb-4">
				<svg className="size-8 text-red-400" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
					<path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
				</svg>
			</div>
			<h3 className="text-lg font-semibold text-gray-800">
				Unable to load notifications
			</h3>
			<p className="text-sm text-gray-500 mt-1 text-center max-w-xs">
				Something went wrong. Please try again.
			</p>
			<button
				onClick={onRetry}
				className="mt-4 px-5 py-2 rounded-xl text-sm font-semibold text-white bg-linear-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer"
			>
				Retry
			</button>
		</div>
	);
}

/**
 * NotificationList — Renders grouped notification timeline.
 *
 * Props:
 *   notifications  – array of notification objects
 *   loading        – boolean
 *   error          – boolean
 *   onRetry        – () => void
 *   onMarkRead     – (notificationId) => void
 *   onAcceptSync   – (requestId) => void
 *   onRejectSync   – (requestId) => void
 *   onReply        – (notification) => void
 */
export default function NotificationList({
	notifications,
	loading,
	error,
	onRetry,
	onMarkRead,
	onAcceptSync,
	onRejectSync,
	onReply,
}) {
	if (loading) return <SkeletonLoader />;
	if (error) return <ErrorState onRetry={onRetry} />;
	if (!notifications?.length) return <EmptyState />;

	const grouped = groupNotificationsByDay(notifications);

	const renderNotification = (notif) => {
		// Sync request
		if (notif.type === 'sync_request') {
			return (
				<SyncRequestCard
					key={notif._id}
					notification={notif}
					onAccept={onAcceptSync}
					onReject={onRejectSync}
					onMarkRead={onMarkRead}
					formatTime={formatRelativeTime}
				/>
			);
		}

		// Comment/Reply/Mention types
		if (['comment', 'reply', 'mention', 'post_comment'].includes(notif.type)) {
			return (
				<CommentNotificationCard
					key={notif._id}
					notification={notif}
					onMarkRead={onMarkRead}
					onReply={onReply}
					formatTime={formatRelativeTime}
				/>
			);
		}

		// Default: post_like, post_tag, event_alert, event_reminder
		return (
			<NotificationCard
				key={notif._id}
				notification={notif}
				onMarkRead={onMarkRead}
				formatTime={formatRelativeTime}
			/>
		);
	};

	return (
		<div className="space-y-6">
			{grouped.map((group) => (
				<section key={group.label}>
					{/* Sticky section header */}
					<div className="sticky top-0 z-10 py-2">
						<div className="inline-flex items-center px-3.5 py-1.5 rounded-xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-sm">
							<span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
								{group.label}
							</span>
						</div>
					</div>

					{/* Notification cards */}
					<div className="space-y-2 mt-2">
						{group.notifications.map(renderNotification)}
					</div>
				</section>
			))}
		</div>
	);
}
