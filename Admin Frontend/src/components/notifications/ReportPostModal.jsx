import { X, AlertCircle, User, MessageSquare, ThumbsUp, Trash2 } from 'lucide-react';
import { useAdminNotifications } from '../../context/AdminNotificationContext';
import { useUser } from '../../context/UserContext';
import { toast } from 'sonner';

export default function ReportPostModal() {
	const { selectedPost, setSelectedPost, deletePostSync, markActionTaken } = useAdminNotifications();
	const { users } = useUser();

	if (!selectedPost) return null;

	const handleClose = () => setSelectedPost(null);

	const isPostUnavailable = selectedPost.isDeleted || !selectedPost.content;

	const handleDeletePost = () => {
		try {
			const customPosts = JSON.parse(localStorage.getItem('aurevia_posts') || '[]');
			const deletedIds = JSON.parse(localStorage.getItem('aurevia_deleted_posts') || '[]');
			
			// Add to deleted posts IDs
			if (!deletedIds.includes(selectedPost.id.toString())) {
				deletedIds.push(selectedPost.id.toString());
				localStorage.setItem('aurevia_deleted_posts', JSON.stringify(deletedIds));
			}

			// Filter out of custom posts
			const updated = customPosts.filter(p => p.id.toString() !== selectedPost.id.toString());
			localStorage.setItem('aurevia_posts', JSON.stringify(updated));

			// Sync with cookie to delete from student side
			deletePostSync(selectedPost.id);

			// Mark notification as action taken
			if (selectedPost.notificationId) {
				markActionTaken(selectedPost.notificationId);
			}

			toast.success('Reported post deleted successfully from platform.');
			handleClose();

			// Broadcast event
			window.dispatchEvent(new Event('aurevia_admin_notifications_change'));
		} catch (error) {
			console.error('Failed to delete reported post:', error);
			toast.error('Failed to complete action.');
		}
	};

	const reporterUser = users.find(u => u.id?.toString() === selectedPost.reporter?.id?.toString());
	const reportedUserObj = users.find(u => u.id?.toString() === selectedPost.user?.id?.toString());

	return (
		<div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
			<div className="bg-[#0f172a]/95 backdrop-blur-2xl border border-white/10 rounded-3xl w-full max-w-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
				
				{/* Modal Header */}
				<div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-white/5">
					<div className="flex items-center gap-2">
						<AlertCircle className="size-5 text-rose-500" />
						<span className="font-bold text-white text-sm">Reported Post Details</span>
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
								{selectedPost.reporter?.avatar ? (
									<img src={selectedPost.reporter.avatar} alt="" className="size-8 rounded-full object-cover border border-white/5" />
								) : (
									<div className="size-8 rounded-full bg-slate-800 flex items-center justify-center font-bold text-white text-xs border border-white/5">
										{selectedPost.reporter?.name?.[0] || 'R'}
									</div>
								)}
								<div>
									<p className="text-xs font-bold text-white">{selectedPost.reporter?.name}</p>
									<p className="text-[10px] text-slate-400 capitalize">{reporterUser?.role || selectedPost.reporter?.role || 'User'}</p>
								</div>
							</div>
						</div>
						
						<div>
							<h4 className="text-[10px] font-bold text-amber-400 uppercase tracking-wider mb-2">Reported User Details</h4>
							<div className="flex items-center gap-2.5">
								{selectedPost.user?.avatar || selectedPost.user?.profileImage ? (
									<img src={selectedPost.user?.avatar || selectedPost.user?.profileImage} alt="" className="size-8 rounded-full object-cover border border-white/5" />
								) : (
									<div className="size-8 rounded-full bg-slate-800 flex items-center justify-center font-bold text-white text-xs border border-white/5">
										{selectedPost.user?.name?.[0] || 'U'}
									</div>
								)}
								<div>
									<p className="text-xs font-bold text-white">{selectedPost.user?.name}</p>
									<p className="text-[10px] text-slate-400 capitalize">{reportedUserObj?.role || selectedPost.user?.role || 'User'}</p>
								</div>
							</div>
						</div>
						
						<div className="md:col-span-2 pt-2 border-t border-white/5">
							<p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Reason for Report</p>
							<p className="text-xs text-rose-300 font-medium bg-rose-500/10 border border-rose-500/20 px-3 py-1.5 rounded-lg">
								{selectedPost.reason || 'No reason provided'}
							</p>
						</div>
					</div>

					{/* Post UI Mock */}
					{isPostUnavailable ? (
						<div className="text-center py-10 border border-white/5 rounded-xl bg-white/5 text-slate-400 font-semibold text-sm">
							This post is unavailable.
						</div>
					) : (
						<div className="rounded-2xl border border-white/10 bg-slate-900/40 backdrop-blur-md overflow-hidden relative shadow-lg">
							{/* Post Header */}
							<div className="flex items-start justify-between px-5 pt-5 pb-3">
								<div className="flex items-center gap-3 min-w-0">
									{selectedPost.user?.avatar || selectedPost.user?.profileImage ? (
										<img
											src={selectedPost.user?.avatar || selectedPost.user?.profileImage}
											alt={selectedPost.user?.name}
											className="w-11 h-11 rounded-full object-cover ring-2 ring-white/5"
										/>
									) : (
										<div className="w-11 h-11 rounded-full bg-linear-to-br from-violet-400 to-indigo-600 flex items-center justify-center text-white font-semibold text-sm ring-2 ring-white/5 shrink-0">
											{selectedPost.user?.name ? selectedPost.user.name.split(" ").map(w => w[0]).join("").slice(0, 2) : "U"}
										</div>
									)}

									<div className="min-w-0">
										<h3 className="text-sm font-semibold text-white truncate">
											{selectedPost.user?.name || 'Aurevia User'}
										</h3>
										<p className="text-xs text-slate-400 truncate">
											{selectedPost.user?.bio || selectedPost.user?.designation || 'SKFGI Platform Member'}
										</p>
										<p className="text-[11px] text-slate-500 mt-0.5">{selectedPost.createdAt || 'Recent'}</p>
									</div>
								</div>
							</div>

							{/* Post Content */}
							<div className="px-5 pb-3">
								<p className="text-sm text-slate-200 leading-relaxed whitespace-pre-wrap">
									{selectedPost.content}
								</p>
								{(selectedPost.image || selectedPost.images?.[0]) && (
									<img
										src={selectedPost.image || selectedPost.images?.[0]}
										alt="Post"
										className="mt-3 rounded-xl w-full max-h-96 object-cover border border-white/5"
									/>
								)}
							</div>

							{/* Post Stats */}
							<div className="flex items-center justify-between px-5 py-2 text-xs text-slate-500 border-t border-white/5">
								<span>
									{selectedPost.likes || 0} {(selectedPost.likes === 1) ? "like" : "likes"}
								</span>
								<span>{selectedPost.commentsCount || selectedPost.comments || 0} comments</span>
							</div>

							{/* Action buttons structure */}
							<div className="flex items-center border-t border-white/5 text-slate-400 text-xs">
								<div className="flex-1 flex items-center justify-center gap-2 py-3 border-r border-white/5">
									<ThumbsUp className="size-4 text-slate-400" />
									<span>Like</span>
								</div>
								<div className="flex-1 flex items-center justify-center gap-2 py-3">
									<MessageSquare className="size-4 text-slate-400" />
									<span>Comment</span>
								</div>
							</div>
						</div>
					)}
				</div>

				{/* Modal Footer */}
				<div className="flex items-center justify-between px-6 py-4 border-t border-white/10 bg-white/5">
					<button
						onClick={handleClose}
						className="px-4 py-2 text-xs font-bold text-slate-400 hover:text-white transition-all cursor-pointer"
					>
						Close
					</button>

					{!isPostUnavailable && (
						<button
							onClick={handleDeletePost}
							className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 shadow-md rounded-xl transition-all cursor-pointer"
						>
							<Trash2 className="size-4 shrink-0" />
							<span>Delete Post</span>
						</button>
					)}
				</div>
			</div>
		</div>
	);
}
