import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { sharePost } from '../utils/sharePost';

import { ArrowLeft, Heart, MessageCircle, Share2, Pin as PinIcon } from 'lucide-react';
import api from '../services/api';
import { getCurrentUser, isAuthenticated } from '../services/authService';
import useToast from '../hooks/useToast';
import Toast from '../components/shared/Toast';

import PostOptionsMenu from '../components/Profile/PostOptionsMenu';
import EditPostModal from '../components/Profile/EditPostModal';
import ScheduledPostCard from '../components/Profile/ScheduledPostCard';
import PostCard from '../components/Dashboard/Feed/PostCard';
import CommentModal from '../components/Dashboard/Comments/CommentModal';
import TaggedUsersList from '../components/Dashboard/Feed/TaggedUsersList';

export default function ProfilePostsPage() {
	const { id } = useParams();
	const navigate = useNavigate();
	const { toasts, addToast, removeToast } = useToast();

	const [currentUser] = useState(() => getCurrentUser());
	const [profile, setProfile] = useState(null);
	const [posts, setPosts] = useState([]);
	const [loading, setLoading] = useState(true);

	// Post editing state
	const [editingPost, setEditingPost] = useState(null);
	const [isEditModalOpen, setIsEditModalOpen] = useState(false);
	const [commentPost, setCommentPost] = useState(null);

	// Redirect if not authenticated
	useEffect(() => {
		const token = localStorage.getItem('token') || sessionStorage.getItem('token');
		if (!token || !isAuthenticated() || !currentUser) {
			navigate('/login');
		}
	}, [currentUser, navigate]);

	// Fetch Profile & User Posts
	const fetchProfileAndPosts = async () => {
		try {
			// Get profile to display name
			const profileRes = await api.get(`/api/profile/${id}`);
			setProfile(profileRes.data);

			// Get posts
			const postsRes = await api.get('/api/posts');
			const allPosts = postsRes.data || [];
			
			// Filter for this user's posts
			let filtered = allPosts.filter(
				(p) =>
					p.userId?.toString() === id.toString() ||
					p.user?._id?.toString() === id.toString() ||
					p.user?.id?.toString() === id.toString()
			);

			const isOwnerUser = currentUser?.id?.toString() === id.toString();
			if (!isOwnerUser) {
				filtered = filtered.filter(p => !p.isScheduled);
			}

			// Sort by: 1. Scheduled, 2. Pinned, 3. Normal
			filtered.sort((a, b) => {
				const aSched = a.isScheduled ? 1 : 0;
				const bSched = b.isScheduled ? 1 : 0;
				if (aSched !== bSched) return bSched - aSched;

				const aPinned = a.isPinned ? 1 : 0;
				const bPinned = b.isPinned ? 1 : 0;
				if (aPinned !== bPinned) return bPinned - aPinned;

				// New posts first
				return b.id > a.id ? 1 : -1;
			});

			// If empty or less than 2, generate/pad standard placeholders
			if (filtered.length === 0 && profileRes.data) {
				const uName = profileRes.data.name;
				const uAvatar = profileRes.data.avatar;
				const uBio = profileRes.data.bio || "Aurevia Network Member";
				filtered = [
					{
						id: `p-fb-1-${id}`,
						userId: id,
						user: { _id: id, name: uName, bio: uBio, avatar: uAvatar },
						content: "Excited to be a part of the Aurevia professional networking platform! Looking forward to connecting with fellow students and alumni. 🚀🎓",
						likes: 24,
						comments: 3,
						createdAt: "2d ago",
						isPinned: false
					},
					{
						id: `p-fb-2-${id}`,
						userId: id,
						user: { _id: id, name: uName, bio: uBio, avatar: uAvatar },
						content: "Networking isn't just about connecting people. It's about connecting people with people, people with ideas, and people with opportunities. Let's keep building! 🙌✨",
						likes: 42,
						comments: 8,
						createdAt: "4d ago",
						isPinned: false
					}
				];
			} else if (filtered.length === 1 && profileRes.data) {
				const uName = profileRes.data.name;
				const uAvatar = profileRes.data.avatar;
				const uBio = profileRes.data.bio || "Aurevia Network Member";
				filtered.push({
					id: `p-fb-2-${id}`,
					userId: id,
					user: { _id: id, name: uName, bio: uBio, avatar: uAvatar },
					content: "Networking isn't just about connecting people. It's about connecting people with people, people with ideas, and people with opportunities. Let's keep building! 🙌✨",
					likes: 42,
					comments: 8,
					createdAt: "4d ago",
					isPinned: false
				});
			}

			let likedPosts = [];
			try {
				likedPosts = JSON.parse(localStorage.getItem('aurevia_likes') || '[]');
			} catch (e) {}

			filtered = filtered.map(p => ({
				...p,
				likedByMe: likedPosts.some(lp => lp.id?.toString() === p.id?.toString())
			}));

			setPosts(filtered);
		} catch (err) {
			console.error('Error loading posts page details:', err);
			addToast('Failed to load posts', 'error');
		} finally {
			setLoading(false);
		}
	};

	const handleLikePost = (post) => {
		if (sessionStorage.getItem('demoMode')) {
			toast.error('You are in Demo Mode. Changes are disabled.');
		}
		let likedPosts = [];
		try {
			likedPosts = JSON.parse(localStorage.getItem('aurevia_likes') || '[]');
		} catch (e) {}

		const isCurrentlyLiked = likedPosts.some(p => p.id?.toString() === post.id?.toString());
		const willLike = !isCurrentlyLiked;

		try {
			if (willLike) {
				if (!likedPosts.some(p => p.id?.toString() === post.id?.toString())) {
					likedPosts.unshift({
						...post,
						likes: willLike ? (post.likes || 0) + 1 : Math.max(0, (post.likes || 0) - 1)
					});
				}
			} else {
				likedPosts = likedPosts.filter(p => p.id?.toString() !== post.id?.toString());
			}
			localStorage.setItem('aurevia_likes', JSON.stringify(likedPosts));
			window.dispatchEvent(new Event('aurevia_activities_change'));
		} catch (e) {
			console.error('Failed to update likes activity', e);
		}

		setPosts(prev => prev.map(p => {
			if (p.id === post.id) {
				const currentLikes = p.likes || 0;
				const newLikes = willLike ? currentLikes + 1 : Math.max(0, currentLikes - 1);
				return {
					...p,
					likes: newLikes,
					likedByMe: willLike
				};
			}
			return p;
		}));
	};

	useEffect(() => {
		if (id) {
			fetchProfileAndPosts();
		}
	}, [id, currentUser]);

	const handlePinPost = async (postId) => {
		try {
			await api.patch(`/api/posts/${postId}/pin`);
			addToast('Post pinned status updated', 'success');
			fetchProfileAndPosts();
		} catch (err) {
			console.error('Error pinning post:', err);
			addToast('Failed to update pin status', 'error');
		}
	};

	const handleStartEdit = (post) => {
		setEditingPost(post);
		setIsEditModalOpen(true);
	};

	const handleSaveEdit = () => {
		addToast('Post updated successfully', 'success');
		fetchProfileAndPosts();
	};

	const handleDeletePost = async (postId) => {
		try {
			await api.delete(`/api/posts/${postId}`);
			addToast('Post deleted', 'success');
			fetchProfileAndPosts();
		} catch (err) {
			console.error('Error deleting post:', err);
			addToast('Failed to delete post', 'error');
		}
	};

	const isOwner = currentUser?.id?.toString() === id.toString();

	if (loading) {
		return (
			<div className="min-h-screen bg-gray-50 flex items-center justify-center">
				<div className="flex flex-col items-center gap-3">
					<div className="size-10 rounded-full border-4 border-cyan-500 border-t-transparent animate-spin" />
					<p className="text-sm font-semibold text-gray-500">Loading Posts...</p>
				</div>
			</div>
		);
	}

	return (
		<div className="min-h-screen bg-linear-to-br from-[#83c8f5] via-[#eff4f9] to-[#83c8f5]">
			<div className="max-w-2xl mx-auto pt-6 space-y-6">
				{/* Top Header Card (Back button, Title) */}
				<div className="bg-white/80 backdrop-blur-xl border border-cyan-200/40 rounded-3xl p-5 shadow-sm flex items-center gap-4 transition-all duration-300 hover:shadow-md">
					<button
						onClick={() => navigate(`/profile/${id}`)}
						className="p-2.5 rounded-2xl text-gray-500 hover:text-cyan-600 hover:bg-cyan-50 transition-all cursor-pointer border border-gray-100 bg-white shadow-2xs active:scale-95"
						title="Back to Profile"
					>
						<ArrowLeft className="size-5" />
					</button>
					<div>
						<h1 className="text-lg font-bold text-gray-950">
							{profile?.name || "Aurevia Member"}'s Posts
						</h1>
						<p className="text-xs text-gray-500">
							Showing all {posts.length} publication
							{posts.length === 1 ? "" : "s"}
						</p>
					</div>
				</div>

				{/* Posts feed */}
				<div className="space-y-4">
					{posts.length === 0 ? (
						<div className="bg-white/80 backdrop-blur-xl rounded-3xl p-12 text-center border border-gray-100 shadow-sm">
							<p className="text-sm text-gray-400 font-medium">
								No posts published yet by this user.
							</p>
						</div>
					) : (
						posts.map((post) => {
							if (post.isScheduled) {
								return (
									<ScheduledPostCard
										key={post.id}
										post={post}
										isOwner={isOwner}
										addToast={addToast}
										onEdit={handleStartEdit}
										onDelete={handleDeletePost}
										onPostNow={async (postId) => {
											try {
												await api.patch(`/api/posts/${postId}`, {
													isScheduled: false,
													scheduledAt: null,
												});
												addToast("Scheduled post published!", "success");
												fetchProfileAndPosts();
											} catch (err) {
												console.error(err);
												addToast("Failed to publish post", "error");
											}
										}}
									/>
								);
							}

							if (!isOwner) {
								return (
									<PostCard
										key={post.id}
										post={post}
										currentUser={currentUser}
										onOpenComments={setCommentPost}
										addToast={addToast}
									/>
								);
							}

							const initials = post.user?.name
								? post.user.name
										.split(" ")
										.map((w) => w[0])
										.join("")
										.slice(0, 2)
								: "?";

							return (
								<article
									key={post.id}
									className="rounded-3xl border border-cyan-200/40 overflow-visible transition-all duration-300 bg-white/70 backdrop-blur-xl hover:bg-white/90 hover:shadow-lg p-5 space-y-4"
								>
									{/* Pinned post banner */}
									{post.isPinned && (
										<div className="flex items-center gap-1.5 text-xs font-bold text-cyan-600 border-b border-cyan-50/50 pb-2">
											<PinIcon className="size-3.5 fill-cyan-500" />
											<span>Pinned Post</span>
										</div>
									)}

									{/* Post Card Header */}
									<div className="flex items-start justify-between">
										<div className="flex items-center gap-3 min-w-0">
											{post.user?.avatar ? (
												<img
													src={post.user.avatar}
													alt={post.user.name}
													className="w-11 h-11 rounded-full object-cover ring-2 ring-gray-100 shrink-0"
												/>
											) : (
												<div className="w-11 h-11 rounded-full bg-linear-to-br from-violet-400 to-indigo-600 flex items-center justify-center text-white font-semibold text-sm ring-2 ring-gray-100 shrink-0">
													{initials}
												</div>
											)}

											<div className="min-w-0">
												<h3 className="text-sm font-bold text-gray-900 truncate">
													{post.user?.name}
												</h3>
												<p className="text-xs text-gray-500 truncate">
													{post.user?.bio || post.user?.designation}
												</p>
												<p className="text-[10px] text-gray-400 mt-0.5">
													{post.createdAt}
												</p>
											</div>
										</div>

										{/* Post Menu Options (for owner only) */}
										{isOwner && (
											<PostOptionsMenu
												post={post}
												onPin={handlePinPost}
												onEdit={handleStartEdit}
												onDelete={handleDeletePost}
												addToast={addToast}
											/>
										)}
									</div>

									{/* Content */}
									<div className="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap">
										{post.content}
									</div>
									<TaggedUsersList post={post} />

									{post.image && (
										<img
											src={post.image}
											alt="Post visual content"
											className="rounded-2xl w-full max-h-96 object-cover border border-gray-100"
										/>
									)}

									{/* Stats */}
									<div className="flex items-center justify-between text-xs text-gray-400 border-t border-gray-50 pt-3">
										<span>
											{post.likes || 0} {post.likes === 1 ? "like" : "likes"}
										</span>
										<span>{post.comments || 0} comments</span>
									</div>

									{/* Action buttons preview */}
									<div className="flex items-center border-t border-gray-100/60 pt-1 -mx-5 -mb-2">
										<button
											onClick={() => handleLikePost(post)}
											className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-semibold transition-colors rounded-bl-3xl cursor-pointer ${
												post.likedByMe ? 'text-red-500 hover:bg-gray-50' : 'text-gray-500 hover:bg-gray-50 hover:text-red-500'
											}`}
										>
											<Heart className={`size-4.5 ${post.likedByMe ? 'fill-red-500 text-red-500' : ''}`} />
											<span>Like</span>
										</button>
										<button
											onClick={() => setCommentPost(post)}
											className="flex-1 flex items-center justify-center gap-2 py-3 text-sm font-semibold text-gray-500 hover:bg-gray-50 hover:text-cyan-600 transition-colors cursor-pointer"
										>
											<MessageCircle className="size-4.5" />
											<span>Comment</span>
										</button>
										<button
											onClick={() => {
												sharePost(post.id, addToast);
											}}
											className="flex-1 flex items-center justify-center gap-2 py-3 text-sm font-semibold text-gray-500 hover:bg-gray-50 hover:text-blue-600 transition-colors rounded-br-3xl cursor-pointer"
										>
											<Share2 className="size-4.5" />
											<span>Share</span>
										</button>
									</div>
								</article>
							);
						})
					)}
				</div>
			</div>

			{/* Edit Post Text Modal */}
			<EditPostModal
				isOpen={isEditModalOpen}
				onClose={() => setIsEditModalOpen(false)}
				post={editingPost}
				onSave={handleSaveEdit}
				addToast={addToast}
			/>

			{commentPost && (
				<CommentModal
					post={commentPost}
					currentUser={currentUser}
					onClose={() => setCommentPost(null)}
					addToast={addToast}
				/>
			)}

			<Toast toasts={toasts} removeToast={removeToast} />
		</div>
	);
}
