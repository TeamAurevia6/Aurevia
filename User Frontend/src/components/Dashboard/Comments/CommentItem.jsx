import { useState } from 'react';
import { Heart, Reply, Pin } from 'lucide-react';
import ReplyItem from './ReplyItem';
import CommentOptionsMenu from './CommentOptionsMenu';
import api from '../../../services/api';
import ReportReasonModal from '../../shared/ReportReasonModal';
import { formatTimeAgo } from '../../../utils/formatTimeAgo';

/**
 * CommentItem — single comment with replies, inline edit, and options menu.
 *
 * Props:
 *   comment     – comment data
 *   postUserId  – post owner's user id
 *   currentUser – logged-in user
 *   onReply     – (comment) => void — activates reply mode
 *   onDelete    – (commentId) => void
 *   onPin       – (commentId) => void
 *   onEdit      – (commentId, newContent) => void
 *   addToast    – toast helper
 */
export default function CommentItem({
	comment,
	postUserId,
	currentUser,
	onReply,
	onDelete,
	onPin,
	onEdit,
	addToast,
}) {
	const [liked, setLiked] = useState(comment.isLiked || false);
	const [likeCount, setLikeCount] = useState(comment.likes || 0);
	const [editing, setEditing] = useState(false);
	const [editContent, setEditContent] = useState(comment.content);
	const [isReportModalOpen, setIsReportModalOpen] = useState(false);

	const isPostOwner = currentUser?.id === postUserId;
	const isCommentOwner = currentUser?.id === comment.user?.id;

	const handleLike = async () => {
		const willLike = !liked;
		setLiked(willLike);
		setLikeCount((prev) => (willLike ? prev + 1 : Math.max(0, prev - 1)));
		try {
			await api.post(`/api/comments/${comment._id}/like`);
		} catch {
			// revert on error
			setLiked(!willLike);
			setLikeCount((prev) => (!willLike ? prev + 1 : Math.max(0, prev - 1)));
		}
	};

	const handleSaveEdit = async () => {
		const trimmed = editContent.trim();
		if (!trimmed || trimmed === comment.content) {
			setEditing(false);
			return;
		}
		try {
			await api.patch(`/api/comments/${comment._id}`, { content: trimmed });
			onEdit?.(comment._id, trimmed);
			setEditing(false);
			addToast?.('Comment updated', 'success');
		} catch {
			addToast?.('Failed to update comment', 'error');
		}
	};

	const handleDelete = () => {
		if (window.confirm('Delete this comment?')) {
			onDelete?.(comment._id);
		}
	};

	const handlePin = () => {
		onPin?.(comment._id);
	};

	const handleReportSubmit = async (reason) => {
		try {
			await api.post(`/api/comments/${comment._id}/report`, { reason });
			addToast?.('Comment reported successfully', 'info');
		} catch {
			addToast?.('Failed to report comment', 'error');
		}
	};

	const handleReport = () => {
		setIsReportModalOpen(true);
	};

	const initials = comment.user?.name
		? comment.user.name
				.split(' ')
				.map((w) => w[0])
				.join('')
				.slice(0, 2)
				.toUpperCase()
		: '?';

	return (
		<div className={`group ${comment.isPinned ? 'relative' : ''}`}>
			{/* Pinned badge */}
			{comment.isPinned && (
				<div className="flex items-center gap-1 mb-1 ml-12">
					<Pin className="size-3 text-cyan-500 fill-cyan-500" />
					<span className="text-[10px] font-semibold text-cyan-600 uppercase tracking-wider">
						Pinned
					</span>
				</div>
			)}

			<div className={`flex gap-2.5 ${comment.isPinned ? 'bg-cyan-50/40 -mx-2 px-2 py-2 rounded-xl' : ''}`}>
				{/* Avatar */}
				<div className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-400 to-indigo-600 flex items-center justify-center text-white font-semibold text-xs shrink-0 overflow-hidden">
					{comment.user?.avatar || comment.user?.profileImage ? (
						<img
							src={comment.user.avatar || comment.user.profileImage}
							alt={comment.user.name}
							className="w-full h-full object-cover"
						/>
					) : (
						<span>{initials}</span>
					)}
				</div>

				{/* Content */}
				<div className="flex-1 min-w-0">
					<div className="flex items-start justify-between gap-2">
						<div className="bg-gray-50/80 rounded-xl px-3 py-2 flex-1 min-w-0">
							<p className="text-xs font-semibold text-gray-900">
								{comment.user?.name}
							</p>

							{editing ? (
								<div className="mt-1">
									<textarea
										value={editContent}
										onChange={(e) => setEditContent(e.target.value)}
										className="w-full text-xs text-gray-700 bg-white border border-gray-200 rounded-lg px-2 py-1.5 resize-none focus:outline-none focus:border-cyan-300 focus:ring-1 focus:ring-cyan-100"
										rows={2}
									/>
									<div className="flex items-center gap-2 mt-1">
										<button
											onClick={handleSaveEdit}
											className="text-[10px] font-semibold text-cyan-600 hover:text-cyan-700 cursor-pointer"
										>
											Save
										</button>
										<button
											onClick={() => {
												setEditing(false);
												setEditContent(comment.content);
											}}
											className="text-[10px] font-semibold text-gray-400 hover:text-gray-600 cursor-pointer"
										>
											Cancel
										</button>
									</div>
								</div>
							) : (
								<p className="text-xs text-gray-700 mt-0.5 leading-relaxed">
									{comment.content}
								</p>
							)}
						</div>

						{/* Options menu */}
						<CommentOptionsMenu
							isPostOwner={isPostOwner}
							isCommentOwner={isCommentOwner}
							isPinned={comment.isPinned}
							onPin={handlePin}
							onDelete={handleDelete}
							onReport={handleReport}
							onEdit={() => setEditing(true)}
						/>
					</div>

					{/* Actions */}
					{!editing && (
						<div className="flex items-center gap-4 mt-1 px-1">
							<span className="text-[10px] text-gray-400">
								{formatTimeAgo(comment.createdAt)}
							</span>
							<button
								onClick={handleLike}
								className={`flex items-center gap-1 text-[10px] font-medium transition-colors cursor-pointer ${
									liked
										? 'text-red-500'
										: 'text-gray-400 hover:text-red-400'
								}`}
							>
								<Heart
									className={`size-3 ${liked ? 'fill-red-500' : ''}`}
								/>
								{likeCount > 0 && likeCount}
							</button>
							<button
								onClick={() => onReply?.(comment)}
								className="flex items-center gap-1 text-[10px] font-medium text-gray-400 hover:text-cyan-500 transition-colors cursor-pointer"
							>
								<Reply className="size-3" />
								Reply
							</button>
						</div>
					)}

					{/* Replies */}
					{comment.replies?.length > 0 && (
						<div className="mt-1">
							{comment.replies.map((reply) => (
								<ReplyItem
									key={reply._id}
									reply={reply}
									onLike={async (replyId) => {
										await api.post(`/api/comments/${replyId}/like`);
									}}
									addToast={addToast}
								/>
							))}
						</div>
					)}
				</div>
			</div>
			<ReportReasonModal 
				isOpen={isReportModalOpen}
				onClose={() => setIsReportModalOpen(false)}
				onSubmit={handleReportSubmit}
				title="Report Comment"
			/>
		</div>
	);
}
