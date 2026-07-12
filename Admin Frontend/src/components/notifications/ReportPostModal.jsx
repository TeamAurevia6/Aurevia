import { useState, useEffect } from 'react';
import { X, AlertCircle, Heart, Trash2, MessageCircle } from 'lucide-react';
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

export default function ReportPostModal() {
	const { selectedPost, setSelectedPost, deletePostSync, markActionTaken } = useAdminNotifications();
	const { users } = useUser();
	const [dbPost, setDbPost] = useState(null);
	const [dbAuthor, setDbAuthor] = useState(null);
	const [loading, setLoading] = useState(false);

	useEffect(() => {
		const fetchPostData = async () => {
			if (!selectedPost) return;
			setLoading(true);

			// 1. Fetch post
			if (selectedPost.id) {
				try {
					const res = await api.get(`/posts/${selectedPost.id}`);
					setDbPost(res.data);
				} catch (err) {
					console.error("Failed to fetch current post details from DB:", err);
					setDbPost(null);
				}
			}

			// 2. Fetch author profile details
			const authorId = selectedPost.user?.id || selectedPost.user?._id || selectedPost.userId;
			if (authorId) {
				try {
					const res = await api.get(`/profile/${authorId}`);
					setDbAuthor(res.data);
				} catch (err) {
					console.error("Failed to fetch author profile from DB:", err);
					setDbAuthor(null);
				}
			}
			setLoading(false);
		};
		fetchPostData();
	}, [selectedPost?.id]);

	if (!selectedPost) return null;

	const handleClose = () => {
		setSelectedPost(null);
		setDbPost(null);
		setDbAuthor(null);
	};

	const isPostUnavailable = selectedPost.isDeleted || (!selectedPost.content && !dbPost);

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
									<p className="text-[10px] text-slate-400 capitalize truncate max-w-[155px]">
										{dbAuthor?.designation || dbAuthor?.bio || reportedUserObj?.role || selectedPost.user?.role || 'User'}
									</p>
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
									{(dbPost?.author?.avatar || selectedPost.user?.avatar || selectedPost.user?.profileImage) ? (
										<img
											src={dbPost?.author?.avatar || selectedPost.user?.avatar || selectedPost.user?.profileImage}
											alt={dbPost?.author?.name || selectedPost.user?.name}
											className="w-11 h-11 rounded-full object-cover ring-2 ring-white/5"
										/>
									) : (
										<div className="w-11 h-11 rounded-full bg-linear-to-tr from-violet-400 to-indigo-600 flex items-center justify-center text-white font-semibold text-sm ring-2 ring-white/5 shrink-0">
											{dbPost?.author?.name ? getInitials(dbPost.author.name) : (selectedPost.user?.name ? getInitials(selectedPost.user.name) : 'U')}
										</div>
									)}

									<div className="min-w-0">
										<h3 className="text-sm font-semibold text-white truncate">
											{dbPost?.author?.name || selectedPost.user?.name}
										</h3>
										<p className="text-xs text-slate-400 truncate">
											{dbAuthor?.designation || dbAuthor?.bio || selectedPost.user?.designation || selectedPost.user?.bio}
										</p>
										<p className="text-[11px] text-slate-500 mt-0.5">
											{formatPostTime(dbPost ? dbPost.createdAt : selectedPost.createdAt)}
										</p>
									</div>
								</div>
							</div>

							{/* Post Content */}
							<div className="px-5 pb-3">
								<p className="text-sm text-slate-200 leading-relaxed whitespace-pre-wrap font-normal">
									{dbPost ? dbPost.content : selectedPost.content}
								</p>

								{/* Unified Media Slider */}
								<PostMediaSlider
									images={dbPost ? (dbPost.images && dbPost.images.length > 0 ? dbPost.images : (dbPost.image ? [dbPost.image] : [])) : (selectedPost.images && selectedPost.images.length > 0 ? selectedPost.images : (selectedPost.image ? [selectedPost.image] : []))}
									video={dbPost ? dbPost.video : selectedPost.video}
								/>
							</div>

							{/* Post Stats */}
							<div className="flex items-center justify-between px-5 py-2 text-xs text-slate-500 border-t border-white/5">
								<span>
									{dbPost ? (typeof dbPost.likes === 'number' ? dbPost.likes : (dbPost.likes?.length || 0)) : (selectedPost.likes || 0)} {((dbPost ? (typeof dbPost.likes === 'number' ? dbPost.likes : (dbPost.likes?.length || 0)) : (selectedPost.likes || 0)) === 1) ? "like" : "likes"}
								</span>
								<span>{dbPost ? (typeof dbPost.comments === 'number' ? dbPost.comments : (dbPost.commentsCount || dbPost.comments || 0)) : (selectedPost.commentsCount || selectedPost.comments || 0)} comments</span>
							</div>

							{/* Action buttons structure */}
							<div className="flex items-center border-t border-white/5 text-slate-400 text-xs">
								<div className="flex-1 flex items-center justify-center gap-2 py-3 border-r border-white/5">
									<Heart className="size-4 text-slate-400" />
									<span>Like</span>
								</div>
								<div className="flex-1 flex items-center justify-center gap-2 py-3">
									<MessageCircle className="size-4 text-slate-400" />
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
