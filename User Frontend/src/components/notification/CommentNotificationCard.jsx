import { useNavigate, useLocation } from 'react-router-dom';
import NotificationActionButtons from './NotificationActionButtons';

/**
 * CommentNotificationCard — Specialized card for comment/reply/mention notifications.
 *
 * Props:
 *   notification – notification object
 *   onMarkRead   – (notificationId) => void
 *   onReply      – (notification) => void
 *   formatTime   – (dateStr) => string
 */
export default function CommentNotificationCard({
	notification,
	onMarkRead,
	onReply,
	formatTime,
}) {
	const navigate = useNavigate();
	const location = useLocation();
	const { sender, isRead, _id, type, message, relatedPostId, commentPreview, createdAt } =
		notification;

	const handleClick = () => {
		if (!isRead) onMarkRead?.(_id);
		if (relatedPostId) navigate(`/posts/${relatedPostId}`, { state: { background: location } });
	};

	const handleReply = () => {
		onReply?.(notification);
	};

	const initials = sender?.name
		? sender.name
				.split(' ')
				.map((w) => w[0])
				.join('')
				.slice(0, 2)
		: '?';

	// Build action text
	const getActionText = () => {
		switch (type) {
			case 'comment':
			case 'post_comment':
				return 'commented on your post';
			case 'reply':
				return 'replied to your comment';
			case 'mention':
				return 'mentioned you in a comment';
			default:
				return message;
		}
	};

	return (
		<div
			onClick={handleClick}
			className={`group relative flex items-start gap-3.5 p-4 rounded-2xl border transition-all duration-300 cursor-pointer ${
				isRead
					? 'bg-white/40 backdrop-blur-xl border-white/30 hover:bg-white/60 hover:shadow-md'
					: 'bg-white/70 backdrop-blur-xl border-cyan-200/40 shadow-sm hover:bg-white/80 hover:shadow-lg'
			} hover:-translate-y-0.5`}
			role="button"
			tabIndex={0}
			onKeyDown={(e) => e.key === 'Enter' && handleClick()}
			aria-label={`${sender?.name} ${getActionText()}`}
		>
			{/* Unread indicator */}
			{!isRead && (
				<span className="absolute top-4 left-1.5 w-2 h-2 rounded-full bg-linear-to-br from-violet-400 to-indigo-500 shadow-sm shadow-violet-300/40" />
			)}

			{/* Avatar */}
			<div className="shrink-0 mt-0.5">
				{sender?.avatar ? (
					<img
						src={sender.avatar}
						alt={sender.name}
						className="w-11 h-11 rounded-full object-cover ring-2 ring-white shadow-sm"
					/>
				) : (
					<div className="w-11 h-11 rounded-full bg-linear-to-br from-violet-400 to-indigo-600 flex items-center justify-center text-white font-bold text-sm shadow-sm ring-2 ring-white">
						{initials}
					</div>
				)}
			</div>

			{/* Content */}
			<div className="flex-1 min-w-0">
				<div className="flex items-start justify-between gap-3">
					<div className="min-w-0 flex-1">
						<p className="text-sm text-gray-800 leading-relaxed">
							<span className="font-semibold text-gray-900">
								{sender?.name}
							</span>{' '}
							<span className="text-gray-600">{getActionText()}</span>
						</p>
						{sender?.designation && (
							<p className="text-xs text-gray-400 mt-0.5 truncate">
								{sender.designation}
							</p>
						)}

						{/* Comment preview */}
						{commentPreview && (
							<div className="mt-2 px-3 py-2 rounded-xl bg-gray-50/60 border border-gray-100/60">
								<p className="text-xs text-gray-500 line-clamp-2 leading-relaxed italic">
									"{commentPreview}"
								</p>
							</div>
						)}

						<p className="text-xs text-gray-400 mt-1.5">
							{formatTime(createdAt)}
						</p>
					</div>

					{/* Reply button */}
					<NotificationActionButtons
						type={type}
						onReply={handleReply}
					/>
				</div>
			</div>
		</div>
	);
}
