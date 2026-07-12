import { useNavigate } from 'react-router-dom';
import NotificationActionButtons from './NotificationActionButtons';

/**
 * SyncRequestCard — Specialized card for sync request notifications.
 *
 * Props:
 *   notification  – notification object
 *   onAccept      – (requestId) => void
 *   onReject      – (requestId) => void
 *   onMarkRead    – (notificationId) => void
 *   formatTime    – (dateStr) => string
 */
export default function SyncRequestCard({
	notification,
	onAccept,
	onReject,
	onMarkRead,
	formatTime,
}) {
	const navigate = useNavigate();
	const { sender, isRead, _id, requestId, createdAt } = notification;

	const isHandled = notification._handled || false;
	const handledAction = notification._handledAction || null;

	const handleClick = () => {
		if (!isRead) onMarkRead?.(_id);
		if (sender?.id) navigate(`/profile/${sender.id}`);
	};

	const handleAccept = (reqId) => {
		onAccept?.(reqId, _id);
	};

	const handleReject = (reqId) => {
		onReject?.(reqId, _id);
	};

	const initials = sender?.name
		? sender.name
				.split(' ')
				.map((w) => w[0])
				.join('')
				.slice(0, 2)
		: '?';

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
			aria-label={`Sync request from ${sender?.name}`}
		>
			{/* Unread indicator */}
			{!isRead && (
				<span className="absolute top-4 left-1.5 w-2 h-2 rounded-full bg-linear-to-br from-cyan-400 to-blue-500 shadow-sm shadow-cyan-300/40" />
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
					<div className="w-11 h-11 rounded-full bg-linear-to-br from-cyan-400 to-blue-600 flex items-center justify-center text-white font-bold text-sm shadow-sm ring-2 ring-white">
						{initials}
					</div>
				)}
			</div>

			{/* Content */}
			<div className="flex-1 min-w-0">
				<div className="flex items-start justify-between gap-3">
					<div className="min-w-0">
						<p className="text-sm text-gray-800 leading-relaxed">
							<span className="font-semibold text-gray-900">
								{sender?.name}
							</span>{' '}
							<span className="text-gray-600">sent you a sync request</span>
						</p>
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

				{/* Action buttons */}
				<div className="mt-3">
					<NotificationActionButtons
						type="sync_request"
						requestId={requestId}
						onAccept={handleAccept}
						onReject={handleReject}
						isHandled={isHandled}
						handledAction={handledAction}
					/>
				</div>
			</div>
		</div>
	);
}
