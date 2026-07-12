import { useNavigate, useLocation } from 'react-router-dom';
import {
	Heart,
	Tag,
	Calendar,
	Clock,
	MessageSquare,
} from 'lucide-react';

/**
 * NotificationCard — Generic notification card for post_like, post_tag,
 * event_alert, and event_reminder types.
 *
 * Props:
 *   notification – notification object
 *   onMarkRead   – (notificationId) => void
 *   formatTime   – (dateStr) => string
 */
export default function NotificationCard({
	notification,
	onMarkRead,
	formatTime,
}) {
	const navigate = useNavigate();
	const location = useLocation();
	const { sender, isRead, _id, type, message, relatedPostId, relatedEventId, createdAt } =
		notification;

	// Click behavior based on type
	const handleClick = () => {
		if (!isRead) onMarkRead?.(_id);

		switch (type) {
			case 'post_like':
			case 'comment_like':
			case 'comment':
			case 'post_tag':
			case 'post_published':
				if (relatedPostId) navigate(`/posts/${relatedPostId}`, { state: { background: location } });
				break;
			case 'event_alert':
			case 'event_reminder':
				navigate('/events');
				break;
			default:
				break;
		}
	};

	const initials = sender?.name
		? sender.name
				.split(' ')
				.map((w) => w[0])
				.join('')
				.slice(0, 2)
		: '?';

	// Type-specific icon and styling
	const getTypeConfig = () => {
		switch (type) {
			case 'post_like':
				return {
					icon: Heart,
					iconColor: 'text-rose-500',
					bgColor: 'from-rose-400 to-pink-500',
					dotColor: 'from-rose-400 to-pink-500 shadow-rose-300/40',
					actionText: 'liked your post',
				};
			case 'comment_like':
				return {
					icon: Heart,
					iconColor: 'text-rose-500',
					bgColor: 'from-rose-400 to-pink-500',
					dotColor: 'from-rose-400 to-pink-500 shadow-rose-300/40',
					actionText: message || 'liked your comment',
				};
			case 'comment':
				return {
					icon: MessageSquare,
					iconColor: 'text-cyan-500',
					bgColor: 'from-cyan-400 to-blue-500',
					dotColor: 'from-cyan-400 to-blue-500 shadow-cyan-300/40',
					actionText: message || 'replied to your comment',
				};
			case 'post_tag':
				return {
					icon: Tag,
					iconColor: 'text-amber-500',
					bgColor: 'from-amber-400 to-orange-500',
					dotColor: 'from-amber-400 to-orange-500 shadow-amber-300/40',
					actionText: 'tagged you in a post',
				};
			case 'event_alert':
				return {
					icon: Calendar,
					iconColor: 'text-emerald-500',
					bgColor: 'from-emerald-400 to-teal-500',
					dotColor: 'from-emerald-400 to-teal-500 shadow-emerald-300/40',
					actionText: message || 'posted a new event',
				};
			case 'event_reminder':
				return {
					icon: Clock,
					iconColor: 'text-blue-500',
					bgColor: 'from-blue-400 to-indigo-500',
					dotColor: 'from-blue-400 to-indigo-500 shadow-blue-300/40',
					actionText: message || 'Event reminder',
				};
			case 'post_published':
				return {
					icon: Clock,
					iconColor: 'text-emerald-500',
					bgColor: 'from-emerald-400 to-teal-500',
					dotColor: 'from-emerald-400 to-teal-500 shadow-emerald-300/40',
					actionText: message || 'Your scheduled post was published',
				};
			default:
				return {
					icon: Heart,
					iconColor: 'text-gray-400',
					bgColor: 'from-gray-400 to-gray-500',
					dotColor: 'from-gray-400 to-gray-500 shadow-gray-300/40',
					actionText: message,
				};
		}
	};

	const config = getTypeConfig();
	const TypeIcon = config.icon;
	const isEvent = type === 'event_alert' || type === 'event_reminder';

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
			aria-label={`${sender?.name} ${config.actionText}`}
		>
			{/* Unread indicator */}
			{!isRead && (
				<span
					className={`absolute top-4 left-1.5 w-2 h-2 rounded-full bg-linear-to-br ${config.dotColor}`}
				/>
			)}

			{/* Avatar */}
			<div className="shrink-0 mt-0.5 relative">
				{sender?.avatar ? (
					<img
						src={sender.avatar}
						alt={sender.name}
						className="w-11 h-11 rounded-full object-cover ring-2 ring-white shadow-sm"
					/>
				) : (
					<div
						className={`w-11 h-11 rounded-full bg-linear-to-br ${config.bgColor} flex items-center justify-center text-white font-bold text-sm shadow-sm ring-2 ring-white`}
					>
						{initials}
					</div>
				)}
				{/* Type badge */}
				<div
					className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-white shadow-sm border border-gray-100 flex items-center justify-center`}
				>
					<TypeIcon className={`size-3 ${config.iconColor}`} />
				</div>
			</div>

			{/* Content */}
			<div className="flex-1 min-w-0">
				<p className="text-sm text-gray-800 leading-relaxed">
					<span className="font-semibold text-gray-900">
						{sender?.name}
					</span>{' '}
					<span className="text-gray-600">
						{isEvent ? '' : config.actionText}
					</span>
				</p>

				{/* Event message (longer, used as full message) */}
				{isEvent && (
					<p className="text-sm text-gray-600 mt-0.5 leading-relaxed">
						{config.actionText}
					</p>
				)}

				{sender?.designation && (
					<p className="text-xs text-gray-400 mt-0.5 truncate">
						{sender.designation}
					</p>
				)}
				<p className="text-xs text-gray-400 mt-1">
					{formatTime(createdAt)}
				</p>
			</div>
		</div>
	);
}
