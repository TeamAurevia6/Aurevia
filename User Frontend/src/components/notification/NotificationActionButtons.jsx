import { useState } from 'react';
import { UserCheck, UserX } from 'lucide-react';

/**
 * NotificationActionButtons — Accept/Reject buttons for sync requests,
 * and Reply button for comment notifications.
 *
 * Props:
 *   type         – notification type
 *   requestId    – for sync request actions
 *   onAccept     – (requestId) => void
 *   onReject     – (requestId) => void
 *   onReply      – () => void
 *   isHandled    – whether the sync request was already accepted/rejected
 */
export default function NotificationActionButtons({
	type,
	requestId,
	onAccept,
	onReject,
	onReply,
	isHandled = false,
	handledAction = null,
}) {
	const [processing, setProcessing] = useState(null); // 'accept' | 'reject' | null

	if (type === 'sync_request') {
		if (isHandled) {
			return (
				<div className="flex items-center gap-1.5">
					<span
						className={`text-xs font-medium px-3 py-1.5 rounded-lg ${
							handledAction === 'accept'
								? 'bg-emerald-50 text-emerald-600'
								: 'bg-gray-100 text-gray-500'
						}`}
					>
						{handledAction === 'accept' ? 'Connected' : 'Declined'}
					</span>
				</div>
			);
		}

		const handleAccept = async (e) => {
			e.stopPropagation();
			if (processing) return;
			setProcessing('accept');
			try {
				await onAccept?.(requestId);
			} finally {
				setProcessing(null);
			}
		};

		const handleReject = async (e) => {
			e.stopPropagation();
			if (processing) return;
			setProcessing('reject');
			try {
				await onReject?.(requestId);
			} finally {
				setProcessing(null);
			}
		};

		return (
			<div className="flex items-center gap-2 shrink-0">
				<button
					onClick={handleAccept}
					disabled={!!processing}
					className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-white bg-linear-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 shadow-sm hover:shadow-md transition-all duration-200 disabled:opacity-50 cursor-pointer"
					aria-label="Accept sync request"
				>
					{processing === 'accept' ? (
						<span className="w-3 h-3 border-2 border-white/40 border-t-white rounded-full animate-spin" />
					) : (
						<UserCheck className="size-3.5" />
					)}
					Accept
				</button>
				<button
					onClick={handleReject}
					disabled={!!processing}
					className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-gray-600 bg-white/60 backdrop-blur-sm border border-gray-200/60 hover:bg-gray-100 hover:text-gray-800 shadow-sm transition-all duration-200 disabled:opacity-50 cursor-pointer"
					aria-label="Reject sync request"
				>
					{processing === 'reject' ? (
						<span className="w-3 h-3 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin" />
					) : (
						<UserX className="size-3.5" />
					)}
					Decline
				</button>
			</div>
		);
	}

	// Comment / Reply / Mention types — Reply button
	if (['comment', 'reply', 'mention', 'post_comment'].includes(type)) {
		return (
			<button
				onClick={(e) => {
					e.stopPropagation();
					onReply?.();
				}}
				className="shrink-0 px-3 py-1.5 rounded-xl text-xs font-semibold text-cyan-600 bg-cyan-50/60 backdrop-blur-sm border border-cyan-200/40 hover:bg-cyan-100/60 hover:text-cyan-700 shadow-sm transition-all duration-200 cursor-pointer"
			>
				Reply
			</button>
		);
	}

	return null;
}
