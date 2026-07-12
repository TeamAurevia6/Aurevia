import { useState, useEffect } from 'react';
import { X, AlertCircle, Trash2, Heart } from 'lucide-react';
import { useAdminNotifications } from '../../context/AdminNotificationContext';
import { useUser } from '../../context/UserContext';
import { toast } from 'sonner';
import api from '../../services/api';
import PostMediaSlider from './PostMediaSlider';

const getInitials = (name) => {
	if (!name) return 'U';
	const parts = name.trim().split(/\s+/);
	if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
	return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const formatPostTime = (dateInput) => {
	if (!dateInput) return 'Recent';
	const date = new Date(dateInput);
	if (isNaN(date.getTime())) return 'Recent';

	const yyyy = date.getFullYear();
	const mm = String(date.getMonth() + 1).padStart(2, '0');
	const dd = String(date.getDate()).padStart(2, '0');

	let hours = date.getHours();
	const minutes = String(date.getMinutes()).padStart(2, '0');
	const ampm = hours >= 12 ? 'PM' : 'AM';
	hours = hours % 12;
	hours = hours ? hours : 12;
	const hh = String(hours).padStart(2, '0');

	return `on ${yyyy}-${mm}-${dd} at ${hh}:${minutes} ${ampm}`;
};

export default function ReportCommentModal() {
	const { selectedComment, setSelectedComment, deleteCommentSync, markActionTaken } = useAdminNotifications();
	const { users } = useUser();
	const [dbPost, setDbPost] = useState(null);
	const [dbCommentAuthor, setDbCommentAuthor] = useState(null);
	const [loading, setLoading] = useState(false);

	useEffect(() => {
		const fetchParentAndAuthor = async () => {
			if (!selectedComment) return;
			setLoading(true);

			// 1. Fetch parent post
			const postId = selectedComment.targetPost?.id || selectedComment.targetPost?._id || selectedComment.postId;
			if (postId) {
				try {
					const res = await api.get(`/posts/${postId}`);
					setDbPost(res.data);
				} catch (err) {
					console.error("Failed to fetch parent post details from DB:", err);
					setDbPost(null);
				}
			}

			// 2. Fetch comment author profile (reported user details)
			const authorId = selectedComment.user?.id || selectedComment.user?._id || selectedComment.userId;
			if (authorId) {
				try {
					const res = await api.get(`/profile/${authorId}`);
					setDbCommentAuthor(res.data);
				} catch (err) {
					console.error("Failed to fetch comment author from DB:", err);
					setDbCommentAuthor(null);
				}
			}
			setLoading(false);
		};
		fetchParentAndAuthor();
	}, [selectedComment?.id]);

	if (!selectedComment) return null;

	const handleClose = () => {
		setSelectedComment(null);
		setDbPost(null);
		setDbCommentAuthor(null);
	};

	const isCommentUnavailable = selectedComment.isDeleted || !selectedComment.content;

	const handleDeleteComment = () => {
		try {
			// Save deletion tag in localStorage
			const deletedIds = JSON.parse(localStorage.getItem('aurevia_deleted_comments') || '[]');
			if (!deletedIds.includes(selectedComment.id.toString())) {
				deletedIds.push(selectedComment.id.toString());
				localStorage.setItem('aurevia_deleted_comments', JSON.stringify(deletedIds));
			}

			// Sync with cookie to delete from student side
			deleteCommentSync(selectedComment.id);

			// Mark notification as action taken
			if (selectedComment.notificationId) {
				markActionTaken(selectedComment.notificationId);
			}

			toast.success('Reported comment deleted successfully from platform.');
			handleClose();

			// Broadcast event
			window.dispatchEvent(new Event('aurevia_admin_notifications_change'));
		} catch (error) {
			console.error('Failed to delete reported comment:', error);
			toast.error('Failed to complete action.');
		}
	};

	const reporterUser = users.find(u => u.id?.toString() === selectedComment.reporter?.id?.toString());
	const reportedUserObj = users.find(u => u.id?.toString() === selectedComment.user?.id?.toString());

	return (
		<div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
			<div className="bg-[#0f172a]/95 backdrop-blur-2xl border border-white/10 rounded-3xl w-full max-w-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">

				{/* Modal Header */}
				<div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-white/5">
					<div className="flex items-center gap-2">
						<AlertCircle className="size-5 text-rose-500" />
						<span className="font-bold text-white text-sm">Reported Comment Details</span>
					</div>
					<button
						onClick={handleClose}
						className="p-1 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white cursor-pointer"
					>
						<X className="size-5" />
					</button>
				</div>

				{/* Modal Content */}
				<div className="p-6 overflow-y-auto space-y-6">

					{/* Reporter & Reported Info Box */}
					<div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-xl border border-white/10 bg-slate-900/60 backdrop-blur-md">
						<div>
							<h4 className="text-[10px] font-bold text-rose-400 uppercase tracking-wider mb-2">Reporter Details</h4>
							<div className="flex items-center gap-2.5">
								{selectedComment.reporter?.avatar ? (
									<img src={selectedComment.reporter.avatar} alt="" className="size-8 rounded-full object-cover border border-white/5" />
								) : (
									<div className="size-8 rounded-full bg-slate-800 flex items-center justify-center font-bold text-white text-xs border border-white/5">
										{selectedComment.reporter?.name?.[0] || 'R'}
									</div>
								)}
								<div>
									<p className="text-xs font-bold text-white">{selectedComment.reporter?.name}</p>
									<p className="text-[10px] text-slate-400 capitalize">{reporterUser?.role || selectedComment.reporter?.role || 'User'}</p>
								</div>
							</div>
						</div>

						<div>
							<h4 className="text-[10px] font-bold text-amber-400 uppercase tracking-wider mb-2">Reported User Details</h4>
							<div className="flex items-center gap-2.5">
								{selectedComment.user?.avatar || selectedComment.user?.profileImage ? (
									<img src={selectedComment.user?.avatar || selectedComment.user?.profileImage} alt="" className="size-8 rounded-full object-cover border border-white/5" />
								) : (
									<div className="size-8 rounded-full bg-slate-800 flex items-center justify-center font-bold text-white text-xs border border-white/5">
										{selectedComment.user?.name?.[0] || 'U'}
									</div>
								)}
								<div>
									<p className="text-xs font-bold text-white">{selectedComment.user?.name}</p>
									<p className="text-[10px] text-slate-400 capitalize truncate max-w-[155px]">
										{dbCommentAuthor?.designation || dbCommentAuthor?.bio || reportedUserObj?.role || selectedComment.user?.role || 'User'}
									</p>
								</div>
							</div>
						</div>

						<div className="md:col-span-2 pt-2 border-t border-white/5">
							<p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Reason for Report</p>
							<p className="text-xs text-rose-300 font-medium bg-rose-500/10 border border-rose-500/20 px-3 py-1.5 rounded-lg">
								{selectedComment.reason || 'No reason provided'}
							</p>
						</div>
					</div>

					{/* Parent Post Context */}
					{(dbPost || selectedComment.targetPost) && (
						<div className="space-y-2">
							<h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Parent Post</h4>
							<div className="rounded-2xl border border-white/10 bg-slate-900/40 backdrop-blur-md overflow-hidden relative shadow-lg">
								{/* Post Header */}
								<div className="flex items-start justify-between px-5 pt-5 pb-3">
									<div className="flex items-center gap-3 min-w-0">
										{(dbPost?.user?.avatar || selectedComment.targetPost?.user?.avatar || selectedComment.targetPost?.user?.profileImage) ? (
											<img
												src={dbPost?.user?.avatar || selectedComment.targetPost?.user?.avatar || selectedComment.targetPost?.user?.profileImage}
												alt={dbPost?.user?.name || selectedComment.targetPost?.user?.name}
												className="w-11 h-11 rounded-full object-cover ring-2 ring-white/5"
											/>
										) : (
											<div className="w-11 h-11 rounded-full bg-linear-to-tr from-violet-400 to-indigo-600 flex items-center justify-center text-white font-semibold text-sm ring-2 ring-white/5 shrink-0">
												{dbPost?.user?.name ? getInitials(dbPost.user.name) : (selectedComment.targetPost?.user?.name ? getInitials(selectedComment.targetPost.user.name) : 'U')}
											</div>
										)}

										<div className="min-w-0">
											<h3 className="text-sm font-semibold text-white truncate">
												{dbPost?.user?.name || selectedComment.targetPost?.user?.name}
											</h3>
											{(dbPost?.user?.designation || dbPost?.user?.bio || selectedComment.targetPost?.user?.designation || selectedComment.targetPost?.user?.bio) && (
												<p className="text-xs text-slate-400 truncate">
													{dbPost?.user?.designation || dbPost?.user?.bio || selectedComment.targetPost?.user?.designation || selectedComment.targetPost?.user?.bio}
												</p>
											)}
											<p className="text-[11px] text-slate-500 mt-0.5">
												{formatPostTime(dbPost ? dbPost.createdAt : selectedComment.targetPost?.createdAt)}
											</p>
										</div>
									</div>
								</div>

								{/* Post Content */}
								<div className="px-5 pb-3">
									<p className="text-sm text-slate-200 leading-relaxed whitespace-pre-wrap font-normal">
										{dbPost ? dbPost.content : selectedComment.targetPost?.content}
									</p>

									{/* Unified Media Slider */}
									<PostMediaSlider
										images={dbPost ? (dbPost.images && dbPost.images.length > 0 ? dbPost.images : (dbPost.image ? [dbPost.image] : [])) : (selectedComment.targetPost?.images && selectedComment.targetPost?.images.length > 0 ? selectedComment.targetPost?.images : (selectedComment.targetPost?.image ? [selectedComment.targetPost?.image] : []))}
										video={dbPost ? dbPost.video : selectedComment.targetPost?.video}
									/>
								</div>

								{/* Post Stats */}
								<div className="flex items-center justify-between px-5 py-2 text-xs text-slate-500 border-t border-white/5">
									<span>
										{dbPost ? (typeof dbPost.likes === 'number' ? dbPost.likes : (dbPost.likes?.length || 0)) : (selectedComment.targetPost?.likes || 0)} {((dbPost ? (typeof dbPost.likes === 'number' ? dbPost.likes : (dbPost.likes?.length || 0)) : (selectedComment.targetPost?.likes || 0)) === 1) ? "like" : "likes"}
									</span>
									<span>{dbPost ? (typeof dbPost.comments === 'number' ? dbPost.comments : (dbPost.commentsCount || dbPost.comments || 0)) : (selectedComment.targetPost?.commentsCount || selectedComment.targetPost?.comments || 0)} comments</span>
								</div>
							</div>
						</div>
					)}

					{/* Reported Comment Thread */}
					<div className="space-y-4">
						<h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Comment Thread</h4>

						{isCommentUnavailable ? (
							<div className="text-center py-8 border border-white/5 rounded-xl bg-white/5 text-slate-400 font-semibold text-sm">
								This comment is unavailable.
							</div>
						) : (
							<div className="space-y-4">
								{/* The Main Comment (matches CommentItem structure) */}
								<div className="flex gap-2.5">
									{/* Avatar */}
									{selectedComment.user?.avatar ? (
										<img
											src={selectedComment.user.avatar}
											alt={selectedComment.user.name}
											className="w-9 h-9 rounded-full object-cover border border-white/10 shrink-0"
										/>
									) : (
										<div className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-400 to-indigo-600 flex items-center justify-center text-white font-semibold text-xs shrink-0 border border-white/10">
											{selectedComment.user?.name ? selectedComment.user.name.split(" ").map(w => w[0]).join("").slice(0, 2) : "U"}
										</div>
									)}

									{/* Content */}
									<div className="flex-1 min-w-0">
										<div className="bg-slate-900/60 border border-white/5 rounded-2xl px-3.5 py-2.5">
											<p className="text-xs font-semibold text-white">
												{selectedComment.user?.name || 'Aurevia User'}
											</p>
											<p className="text-xs text-slate-300 mt-1 leading-relaxed">
												{selectedComment.content}
											</p>
										</div>

										{/* Inline Actions */}
										<div className="flex items-center gap-4 mt-1 px-1">
											<span className="text-[10px] text-slate-500">
												{formatPostTime(selectedComment.createdAt)}
											</span>
											<span className="text-[10px] font-semibold text-slate-400 flex items-center gap-1">
												<Heart className="size-3 text-slate-500" />
												<span>{selectedComment.likes || 0} likes</span>
											</span>
										</div>
									</div>
								</div>

								{/* Indented Replies Mock */}
								{selectedComment.replies && selectedComment.replies.length > 0 && (
									<div className="pl-6 border-l border-white/10 space-y-3">
										{selectedComment.replies.map((reply) => (
											<div key={reply.id} className="flex gap-2.5">
												{reply.user?.avatar ? (
													<img
														src={reply.user.avatar}
														alt={reply.user.name}
														className="w-7 h-7 rounded-full object-cover border border-white/10 shrink-0"
													/>
												) : (
													<div className="w-7 h-7 rounded-full bg-slate-800 flex items-center justify-center text-white font-semibold text-[10px] shrink-0 border border-white/10">
														{reply.user?.name ? reply.user.name.split(" ").map(w => w[0]).join("").slice(0, 2) : "U"}
													</div>
												)}
												<div className="flex-1 min-w-0">
													<div className="bg-slate-900/40 border border-white/5 rounded-xl px-3 py-2">
														<p className="text-[10px] font-semibold text-white">
															{reply.user?.name || 'User'}
														</p>
														<p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
															{reply.content}
														</p>
													</div>
													<div className="flex items-center gap-4 mt-0.5 px-1">
														<span className="text-[9px] text-slate-500">
															{reply.createdAt || 'Recent'}
														</span>
													</div>
												</div>
											</div>
										))}
									</div>
								)}
							</div>
						)}
					</div>
				</div>

				{/* Modal Footer */}
				<div className="flex items-center justify-between px-6 py-4 border-t border-white/10 bg-white/5">
					<button
						onClick={handleClose}
						className="px-4 py-2 text-xs font-bold text-slate-400 hover:text-white transition-all cursor-pointer"
					>
						Close
					</button>

					{!isCommentUnavailable && (
						<button
							onClick={handleDeleteComment}
							className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 shadow-md rounded-xl transition-all cursor-pointer"
						>
							<Trash2 className="size-4 shrink-0" />
							<span>Delete Comment</span>
						</button>
					)}
				</div>
			</div>
		</div>
	);
}
