import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, MessageCircle, Share2, MoreHorizontal, Bookmark, BookmarkX, ArrowRight, FolderHeart } from 'lucide-react';
import api from '../../services/api';

export default function SavedPostsSection({ currentUser, addToast }) {
	const navigate = useNavigate();
	const [savedPosts, setSavedPosts] = useState([]);
	const [loading, setLoading] = useState(true);
	const [showMenu, setShowMenu] = useState(false);
	const menuRef = useRef(null);

	const fetchSavedPosts = async () => {
		try {
			const res = await api.get('/api/posts/saved');
			setSavedPosts(res.data || []);
		} catch (err) {
			console.error('Error fetching saved posts:', err);
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		fetchSavedPosts();
	}, []);

	useEffect(() => {
		const handleOutsideClick = (e) => {
			if (menuRef.current && !menuRef.current.contains(e.target)) {
				setShowMenu(false);
			}
		};
		if (showMenu) document.addEventListener('mousedown', handleOutsideClick);
		return () => document.removeEventListener('mousedown', handleOutsideClick);
	}, [showMenu]);

	const handleUnsave = async (postId) => {
		try {
			await api.delete(`/api/posts/unsave/${postId}`);
			addToast?.('Post removed from saved', 'success');
			setShowMenu(false);
			fetchSavedPosts();
		} catch (err) {
			console.error('Error unsaving post:', err);
			addToast?.('Failed to unsave post', 'error');
		}
	};

	if (loading) {
		return (
			<div className="bg-white rounded-2xl shadow-sm border border-cyan-200/40 p-6 animate-pulse">
				<div className="h-4 bg-gray-200 rounded-sm w-1/4 mb-4"></div>
				<div className="h-28 bg-gray-150 rounded-xl"></div>
			</div>
		);
	}

	if (savedPosts.length === 0) return null;

	const post = savedPosts[0]; // Initially show 1 post
	const initials = post.user?.name
		? post.user.name.split(' ').map((w) => w[0]).join('').slice(0, 2)
		: '?';

	return (
		<div className="space-y-4">
			<div className="bg-white rounded-2xl shadow-sm border border-cyan-200/40 p-5 pb-3">
				<div className="flex items-center gap-2 mb-2">
					<FolderHeart className="size-5 text-cyan-600" />
					<h2 className="text-lg font-bold text-gray-900">Saved Posts</h2>
				</div>
			</div>

			{/* Renders the single saved post card */}
			<article className="rounded-3xl border border-cyan-200/40 overflow-visible transition-all duration-300 bg-white/70 backdrop-blur-xl p-5 space-y-4 shadow-sm hover:shadow-md">
				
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

					{/* 3-Dot Options Menu */}
					<div className="relative" ref={menuRef}>
						<button
							onClick={() => setShowMenu(!showMenu)}
							className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
						>
							<MoreHorizontal className="size-5" />
						</button>

						{showMenu && (
							<div className="absolute right-0 top-full mt-1.5 w-44 bg-white rounded-xl shadow-lg border border-gray-100 py-1.5 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
								<button
									onClick={() => handleUnsave(post.id)}
									className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-red-500 hover:bg-red-50 transition-colors cursor-pointer text-left font-semibold"
								>
									<BookmarkX className="size-4 text-red-400" />
									<span>Unsave Post</span>
								</button>
							</div>
						)}
					</div>
				</div>

				<div className="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap">
					{post.content}
				</div>

				{post.image && (
					<img
						src={post.image}
						alt="Saved visual content"
						className="rounded-2xl w-full max-h-96 object-cover border border-gray-100"
					/>
				)}

				{/* Actions */}
				<div className="flex items-center border-t border-gray-100/60 pt-1 -mx-5 -mb-2">
					<div className="flex-1 flex items-center justify-center gap-2 py-3 text-xs font-semibold text-gray-400">
						<Heart className="size-4.5" />
						<span>Like</span>
					</div>
					<div className="flex-1 flex items-center justify-center gap-2 py-3 text-xs font-semibold text-gray-400">
						<MessageCircle className="size-4.5" />
						<span>Comment</span>
					</div>
					<div className="flex-1 flex items-center justify-center gap-2 py-3 text-xs font-semibold text-gray-400">
						<Share2 className="size-4.5" />
						<span>Share</span>
					</div>
				</div>

			</article>

			{/* Show More Link */}
			{savedPosts.length > 1 && (
				<button
					onClick={() => navigate('/profile/saved')}
					className="w-full flex items-center justify-center gap-2 py-3 bg-white hover:bg-cyan-50/50 text-cyan-700 font-semibold text-sm rounded-2xl border border-cyan-200/40 shadow-2xs hover:shadow-sm hover:border-cyan-300 transition-all duration-200 cursor-pointer active:scale-98"
				>
					<span>See More Saved Posts ({savedPosts.length})</span>
					<ArrowRight className="size-4" />
				</button>
			)}
		</div>
	);
}
