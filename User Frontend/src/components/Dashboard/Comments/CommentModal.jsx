import { useState, useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import CommentList from './CommentList';
import CommentInput from './CommentInput';
import api from '../../../services/api';
import { saveActivity } from '../../../services/sharedStateService';

/**
 * CommentModal — centered modal with post summary, scrollable comments, and fixed input.
 *
 * Props:
 *   post        – post data object
 *   currentUser – logged-in user
 *   onClose     – () => void
 *   addToast    – toast helper
 */
export default function CommentModal({ post, currentUser, onClose, addToast }) {
	const [comments, setComments] = useState([]);
	const [loading, setLoading] = useState(true);
	const [replyingTo, setReplyingTo] = useState(null);
	const listRef = useRef(null);

	// Fetch comments
	useEffect(() => {
		const fetchComments = async () => {
			try {
				setLoading(true);
				const res = await api.get(`/api/comments/${post.id}`);
				setComments(res.data || []);
			} catch (err) {
				console.error('Failed to fetch comments:', err);
			} finally {
				setLoading(false);
			}
		};
		fetchComments();
	}, [post.id]);

	// Close on Escape
	useEffect(() => {
		const handler = (e) => {
			if (e.key === 'Escape') onClose();
		};
		document.addEventListener('keydown', handler);
		return () => document.removeEventListener('keydown', handler);
	}, [onClose]);

	// Prevent body scroll
	useEffect(() => {
		document.body.style.overflow = 'hidden';
		return () => {
			document.body.style.overflow = '';
		};
	}, []);

	// Auto-scroll to bottom when new comment added
	const scrollToBottom = () => {
		setTimeout(() => {
			if (listRef.current) {
				listRef.current.scrollTop = listRef.current.scrollHeight;
			}
		}, 100);
	};

	const handleSubmit = async (content) => {
		try {
			if (replyingTo) {
				const res = await api.post(`/api/comments/${replyingTo._id}/reply`, { content });
				// Add as reply
				setComments((prev) =>
					prev.map((c) =>
						c._id === replyingTo._id
							? { ...c, replies: [...(c.replies || []), res.data] }
							: c
					)
				);
				addToast?.('Reply posted', 'success');
			} else {
				const payload = {
					postId: post.id,
					content,
					userId: currentUser?.id,
					userName: currentUser?.name,
				};
				const res = await api.post('/api/comments/create', payload);
				// Add as top-level comment
				setComments((prev) => [...prev, res.data]);

				// Save comment activity
				const activityComment = {
					_id: res.data?._id || `act_c_${Date.now()}`,
					postId: post.id,
					postTitle: post.content,
					postAuthor: post.user?.name || 'Aurevia Member',
					content: content,
					createdAt: 'Just now',
					likes: 0,
					user: {
						id: currentUser?.id,
						name: currentUser?.name
					},
					replies: []
				};
				saveActivity('comments', activityComment);
				window.dispatchEvent(new Event('aurevia_activities_change'));

				addToast?.('Comment added', 'success');
			}

			setReplyingTo(null);
			scrollToBottom();
		} catch (err) {
			console.error('Failed to post comment:', err);
			addToast?.('Failed to post comment', 'error');
		}
	};

	const handleDelete = async (commentId) => {
		try {
			await api.delete(`/api/comments/${commentId}`);
			setComments((prev) => prev.filter((c) => c._id !== commentId));
			addToast?.('Comment deleted', 'success');
		} catch {
			addToast?.('Failed to delete comment', 'error');
		}
	};

	const handlePin = async (commentId) => {
		try {
			await api.patch(`/api/comments/${commentId}/pin`);
			setComments((prev) =>
				prev.map((c) =>
					c._id === commentId ? { ...c, isPinned: !c.isPinned } : c
				)
			);
			addToast?.('Comment pin toggled', 'success');
		} catch {
			addToast?.('Failed to pin comment', 'error');
		}
	};

	const handleEdit = (commentId, newContent) => {
		setComments((prev) =>
			prev.map((c) =>
				c._id === commentId ? { ...c, content: newContent } : c
			)
		);
	};

	const postInitials = post.user?.name
		? post.user.name
				.split(' ')
				.map((w) => w[0])
				.join('')
				.slice(0, 2)
				.toUpperCase()
		: '?';

	return (
		<div className="fixed inset-0 z-[100] flex items-center justify-center">
			{/* Backdrop */}
			<div
				className="absolute inset-0 bg-black/50 backdrop-blur-sm"
				onClick={onClose}
			/>

			{/* Modal */}
			<div className="relative w-full max-w-lg mx-4 bg-white rounded-2xl shadow-2xl flex flex-col max-h-[80vh] animate-in fade-in zoom-in-95 duration-200">
				{/* Header — Post summary */}
				<div className="flex items-start justify-between px-4 py-3 border-b border-gray-100">
					<div className="flex items-center gap-3 min-w-0">
						<div className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-400 to-indigo-600 flex items-center justify-center text-white font-semibold text-xs shrink-0 overflow-hidden">
							{post.user?.profileImage || post.user?.avatar ? (
								<img
									src={post.user.profileImage || post.user.avatar}
									alt={post.user.name}
									className="w-full h-full object-cover"
								/>
							) : (
								<span>{postInitials}</span>
							)}
						</div>
						<div className="min-w-0">
							<p className="text-sm font-semibold text-gray-900 truncate">
								{post.user?.name}
							</p>
							<p className="text-xs text-gray-500 truncate">
								{post.user?.bio || post.user?.designation}
							</p>
						</div>
					</div>
					<button
						onClick={onClose}
						className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors shrink-0 cursor-pointer"
						aria-label="Close"
					>
						<X className="size-5 text-gray-400" />
					</button>
				</div>

				{/* Post content preview */}
				<div className="px-4 py-3 border-b border-gray-50">
					<p className="text-sm text-gray-700 line-clamp-2 leading-relaxed">
						{post.content}
					</p>
				</div>

				{/* Comments area */}
				<div ref={listRef} className="flex-1 overflow-y-auto min-h-0">
					{loading ? (
						<div className="px-4 py-6 space-y-4">
							{[1, 2, 3].map((i) => (
								<div key={i} className="flex gap-2.5 animate-pulse">
									<div className="w-9 h-9 rounded-full bg-gray-200 shrink-0" />
									<div className="flex-1 space-y-2">
										<div className="h-3 bg-gray-200 rounded w-1/3" />
										<div className="h-2.5 bg-gray-100 rounded w-3/4" />
									</div>
								</div>
							))}
						</div>
					) : (
						<CommentList
							comments={comments}
							postUserId={post.userId}
							currentUser={currentUser}
							onReply={setReplyingTo}
							onDelete={handleDelete}
							onPin={handlePin}
							onEdit={handleEdit}
							addToast={addToast}
						/>
					)}
				</div>

				{/* Comment input — fixed at bottom */}
				<CommentInput
					currentUser={currentUser}
					replyingTo={replyingTo}
					onCancelReply={() => setReplyingTo(null)}
					onSubmit={handleSubmit}
				/>
			</div>
		</div>
	);
}
