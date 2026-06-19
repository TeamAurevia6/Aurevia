import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { sharePost } from '../../utils/sharePost';

import PostCard from '../Dashboard/Feed/PostCard';
import ScheduledPostCard from './ScheduledPostCard';
import EditPostModal from './EditPostModal';
import PostOptionsMenu from './PostOptionsMenu';
import CommentModal from '../Dashboard/Comments/CommentModal';
import TaggedUsersList from '../Dashboard/Feed/TaggedUsersList';
import api from '../../services/api';
import { ArrowRight, FileText, Heart, MessageCircle, Share2, Pin as PinIcon } from 'lucide-react';

export default function PostsPreview({ profile, currentUser, addToast }) {
	const navigate = useNavigate();
	const [posts, setPosts] = useState([]);
	const [loading, setLoading] = useState(true);
	const [editingPost, setEditingPost] = useState(null);
	const [commentPost, setCommentPost] = useState(null);

	const isOwner = currentUser?.id?.toString() === profile?.id?.toString();

	const handlePinPost = async (postId) => {
		try {
			await api.patch(`/api/posts/${postId}/pin`);
			addToast?.('Post pinned status updated', 'success');
			fetchUserPosts();
		} catch (err) {
			console.error('Error pinning post:', err);
			addToast?.('Failed to update pin status', 'error');
		}
	};

	const handleStartEdit = (post) => {
		setEditingPost(post);
	};

	const handleDeletePost = async (postId) => {
		try {
			await api.delete(`/api/posts/${postId}`);
			addToast?.('Post deleted', 'success');
			fetchUserPosts();
		} catch (err) {
			console.error('Error deleting post:', err);
			addToast?.('Failed to delete post', 'error');
		}
	};

	const handleEditScheduled = (post) => {
		setEditingPost(post);
	};

	const handleDeleteScheduled = async (postId) => {
		try {
			await api.delete(`/api/posts/${postId}`);
			addToast?.('Scheduled post deleted', 'success');
			setPosts(prev => prev.filter(p => p.id !== postId));
		} catch (err) {
			console.error('Error deleting scheduled post:', err);
			addToast?.('Failed to delete scheduled post', 'error');
		}
	};

	const handlePostNowScheduled = async (postId, isAuto = false) => {
		try {
			await api.patch(`/api/posts/${postId}`, {
				isScheduled: false,
				scheduledAt: null
			});
			addToast?.(isAuto ? 'Scheduled post published!' : 'Post published now!', 'success');
			fetchUserPosts();
		} catch (err) {
			console.error('Error publishing scheduled post:', err);
			addToast?.('Failed to publish post', 'error');
		}
	};

	const fetchUserPosts = async () => {
		try {
			const res = await api.get('/api/posts');
			const allPosts = res.data || [];
			
			// Filter posts by profile ID
			let filtered = allPosts.filter(
				(post) =>
					post.userId?.toString() === profile.id?.toString() ||
					post.user?._id?.toString() === profile.id?.toString() ||
					post.user?.id?.toString() === profile.id?.toString()
			);

			// Filter out scheduled posts if not the profile owner
			if (!isOwner) {
				filtered = filtered.filter(p => !p.isScheduled);
			}

			// Sort: 1. Scheduled Post, 2. Pinned Post, 3. Normal Post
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

			// Fallback if no posts exist for this user or less than 2
			if (filtered.length === 0) {
				filtered = [
					{
						id: `p-fb-1-${profile.id}`,
						userId: profile.id,
						user: {
							_id: profile.id,
							name: profile.name,
							bio: profile.bio || "Aurevia Network Member",
							avatar: profile.avatar,
						},
						content: "Excited to be a part of the Aurevia professional networking platform! Looking forward to connecting with fellow students and alumni. 🚀🎓",
						likes: 24,
						comments: 3,
						createdAt: "2d ago",
					},
					{
						id: `p-fb-2-${profile.id}`,
						userId: profile.id,
						user: {
							_id: profile.id,
							name: profile.name,
							bio: profile.bio || "Aurevia Network Member",
							avatar: profile.avatar,
						},
						content: "Networking isn't just about connecting people. It's about connecting people with people, people with ideas, and people with opportunities. Let's keep building! 🙌✨",
						likes: 42,
						comments: 8,
						createdAt: "4d ago",
					}
				];
			} else if (filtered.length === 1) {
				filtered.push({
					id: `p-fb-2-${profile.id}`,
					userId: profile.id,
					user: {
						_id: profile.id,
						name: profile.name,
						bio: profile.bio || "Aurevia Network Member",
						avatar: profile.avatar,
					},
					content: "Networking isn't just about connecting people. It's about connecting people with people, people with ideas, and people with opportunities. Let's keep building! 🙌✨",
					likes: 42,
					comments: 8,
					createdAt: "4d ago",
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
			console.error("Error fetching user posts:", err);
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
		if (profile?.id) {
			fetchUserPosts();
		}
	}, [profile?.id, profile?.name, profile?.avatar, profile?.bio, isOwner]);

	if (loading) {
		return (
			<div className="bg-white rounded-2xl shadow-sm border border-cyan-200/40 p-6">
				<div className="animate-pulse space-y-4">
					<div className="h-4 bg-gray-200 rounded-sm w-1/4"></div>
					<div className="h-24 bg-gray-200 rounded-xl"></div>
					<div className="h-24 bg-gray-200 rounded-xl"></div>
				</div>
			</div>
		);
	}

	// Show only 2 posts initially
	const previewPosts = posts.slice(0, 2);

	return (
		<div className="space-y-4">
			<div className="bg-white rounded-2xl shadow-sm border border-cyan-200/40 p-5 pb-3">
				<div className="flex items-center gap-2 mb-3">
					<FileText className="size-5 text-cyan-600" />
					<h2 className="text-lg font-bold text-gray-900">Recent Posts</h2>
				</div>
			</div>

			<div className="space-y-4">
				{previewPosts.map((post) => {
					if (post.isScheduled) {
						return (
							<ScheduledPostCard
								key={post.id}
								post={post}
								isOwner={isOwner}
								addToast={addToast}
								onEdit={handleEditScheduled}
								onDelete={handleDeleteScheduled}
								onPostNow={handlePostNowScheduled}
							/>
						);
					}
					
					if (isOwner) {
						const initials = post.user?.name
							? post.user.name.split(' ').map((w) => w[0]).join('').slice(0, 2)
							: '?';

						return (
							<article
								key={post.id}
								className="rounded-3xl border border-cyan-200/40 overflow-visible transition-all duration-300 bg-white/70 backdrop-blur-xl hover:bg-white/80 hover:shadow-lg p-5 space-y-4 text-left"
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

									<PostOptionsMenu
										post={post}
										onPin={handlePinPost}
										onEdit={handleStartEdit}
										onDelete={handleDeletePost}
										addToast={addToast}
									/>
								</div>

								{/* Content */}
								<div className="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap">
									{post.content}
								</div>
								<TaggedUsersList post={post} />

								{post.image && (
									<img
										src={post.image}
										alt="Post visual"
										className="rounded-2xl w-full max-h-96 object-cover border border-gray-100"
									/>
								)}

								{/* Stats */}
								<div className="flex items-center justify-between text-xs text-gray-400 border-t border-gray-50 pt-3">
									<span>
										{post.likes || 0} {post.likes === 1 ? 'like' : 'likes'}
									</span>
									<span>{post.comments || 0} comments</span>
								</div>

								{/* Action buttons */}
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
					}

					return (
						<PostCard
							key={post.id}
							post={post}
							currentUser={currentUser}
							addToast={addToast}
							onOpenComments={setCommentPost}
						/>
					);
				})}
			</div>

			{posts.length > 0 && (
				<button
					onClick={() => navigate(`/profile/${profile.id}/posts`)}
					className="w-full flex items-center justify-center gap-2 py-3 bg-white hover:bg-cyan-50/50 text-cyan-700 font-semibold text-sm rounded-2xl border border-cyan-200/40 shadow-2xs hover:shadow-sm hover:border-cyan-300 transition-all duration-200 cursor-pointer active:scale-98"
				>
					<span>See All Posts →</span>
				</button>
			)}

			<EditPostModal
				isOpen={editingPost !== null}
				onClose={() => setEditingPost(null)}
				post={editingPost}
				onSave={(updatedPost) => {
					setPosts(prev => prev.map(p => p.id === updatedPost.id ? updatedPost : p));
					setEditingPost(null);
				}}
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
		</div>
	);
}
