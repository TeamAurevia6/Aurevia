import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { sharePost } from '../utils/sharePost';
import { formatTimeAgo } from '../utils/formatTimeAgo';
import CommentModal from '../components/Dashboard/Comments/CommentModal';
import TaggedUsersList from '../components/Dashboard/Feed/TaggedUsersList';
import ImageModal from '../components/shared/ImageModal';
import PostMediaSlider from '../components/shared/PostMediaSlider';

import {
	ArrowLeft,
	Heart,
	MessageCircle,
	Share2,
	MoreHorizontal,
	BookmarkX,
	FolderHeart,
} from 'lucide-react';
import api from '../services/api';
import { getCurrentUser, isAuthenticated } from '../services/authService';
import useToast from '../hooks/useToast';
import Toast from '../components/shared/Toast';

export default function SavedPostsPage() {
	const navigate = useNavigate();
	const { toasts, addToast, removeToast } = useToast();
	const [currentUser] = useState(() => getCurrentUser());
	const [savedPosts, setSavedPosts] = useState([]);
	const [loading, setLoading] = useState(true);
	const [commentPost, setCommentPost] = useState(null);


	// Menu options dropdown track
	const [activeMenuId, setActiveMenuId] = useState(null);
	const menuRef = useRef(null);

	useEffect(() => {
		const token = sessionStorage.getItem('token');
		if (!token || !isAuthenticated() || !currentUser) {
			navigate('/login');
		}
	}, [currentUser, navigate]);

	const fetchSavedPosts = async () => {
		try {
			const res = await api.get('/api/posts/saved');
			setSavedPosts(res.data || []);
		} catch (err) {
			console.error('Error fetching saved posts:', err);
			addToast('Failed to load saved posts', 'error');
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		fetchSavedPosts();
		window.addEventListener('aurevia_posts_change', fetchSavedPosts);
		return () => {
			window.removeEventListener('aurevia_posts_change', fetchSavedPosts);
		};
	}, []);

	useEffect(() => {
		const handleOutsideClick = (e) => {
			if (menuRef.current && !menuRef.current.contains(e.target)) {
				setActiveMenuId(null);
			}
		};
		if (activeMenuId !== null) {
			document.addEventListener('mousedown', handleOutsideClick);
		}
		return () =>
			document.removeEventListener('mousedown', handleOutsideClick);
	}, [activeMenuId]);

	const handleUnsave = async (postId) => {
		try {
			await api.delete(`/api/posts/unsave/${postId}`);
			addToast('Post removed from saved', 'success');
			setActiveMenuId(null);
			fetchSavedPosts();
		} catch (err) {
			console.error('Error unsaving post:', err);
			addToast('Failed to unsave post', 'error');
		}
	};

	if (loading) {
		return (
			<div className='min-h-screen bg-gray-50 flex items-center justify-center'>
				<div className='flex flex-col items-center gap-3'>
					<div className='size-10 rounded-full border-4 border-cyan-500 border-t-transparent animate-spin' />
					<p className='text-sm font-semibold text-gray-500'>
						Loading Saved Posts...
					</p>
				</div>
			</div>
		);
	}

	return (
		<div className='min-h-screen bg-linear-to-br from-[#83c8f5] via-[#eff4f9] to-[#83c8f5]'>
			<div className='max-w-2xl mx-auto pt-6 space-y-6'>
				{/* Top Header Card */}
				<div className='bg-white/80 backdrop-blur-xl border border-cyan-200/40 rounded-3xl p-5 shadow-sm flex items-center gap-4 transition-all duration-300 hover:shadow-md'>
					<button
						onClick={() => navigate(`/profile/${currentUser?.id}`)}
						className='p-2.5 rounded-2xl text-gray-500 hover:text-cyan-600 hover:bg-cyan-50 transition-all cursor-pointer border border-gray-100 bg-white shadow-2xs active:scale-95'
						title='Back to Profile'
					>
						<ArrowLeft className='size-5' />
					</button>
					<div className='flex items-center gap-2'>
						<FolderHeart className='size-6 text-cyan-600' />
						<div>
							<h1 className='text-lg font-bold text-gray-950'>
								Saved Publications
							</h1>
							<p className='text-xs text-gray-500'>
								You have {savedPosts.length} saved post
								{savedPosts.length === 1 ? '' : 's'}
							</p>
						</div>
					</div>
				</div>

				{/* Saved Posts List */}
				<div className='space-y-4'>
					{savedPosts.length === 0 ? (
						<div className='bg-white/80 backdrop-blur-xl rounded-3xl p-12 text-center border border-gray-100 shadow-sm'>
							<p className='text-sm text-gray-400 font-medium'>
								No saved publications found.
							</p>
						</div>
					) : (
						savedPosts.map((post) => (
							<SavedPostItem
								key={post.id}
								post={post}
								currentUser={currentUser}
								onUnsave={handleUnsave}
								onOpenComments={setCommentPost}
								addToast={addToast}
							/>
						))
					)}
				</div>
			</div>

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

function SavedPostItem({ post, onUnsave, onOpenComments, addToast }) {
	const [liked, setLiked] = useState(() => !!post.isLiked);
	const [likeCount, setLikeCount] = useState(post.likes || 0);
	const [showMenu, setShowMenu] = useState(false);
	const [isImageModalOpen, setIsImageModalOpen] = useState(false);
	const [selectedImageIndex, setSelectedImageIndex] = useState(0);
	const menuRef = useRef(null);

	useEffect(() => {
		const handleOutsideClick = (e) => {
			if (menuRef.current && !menuRef.current.contains(e.target)) {
				setShowMenu(false);
			}
		};
		if (showMenu) document.addEventListener('mousedown', handleOutsideClick);
		return () => document.removeEventListener('mousedown', handleOutsideClick);
	}, [showMenu]);

	const handleLike = async () => {
		if (sessionStorage.getItem('demoMode')) {
			toast.error('You are in Demo Mode. Changes are disabled.');
		}
		const willLike = !liked;
		setLiked(willLike);
		setLikeCount(prev => willLike ? prev + 1 : Math.max(0, prev - 1));
		try {
			await api.post(`/api/posts/${post.id}/like`);
			window.dispatchEvent(new Event('aurevia_activities_change'));
		} catch (e) {
			console.error('Failed to update likes activity in database:', e);
			setLiked(!willLike);
			setLikeCount(prev => !willLike ? prev + 1 : Math.max(0, prev - 1));
		}
	};

	const initials = post.user?.name
		? post.user.name
				.split(' ')
				.map((w) => w[0])
				.join('')
				.slice(0, 2)
		: '?';

	return (
		<article
			className='rounded-3xl border border-cyan-200/40 overflow-visible transition-all duration-300 bg-white/70 backdrop-blur-xl hover:bg-white/90 hover:shadow-lg p-5 space-y-4 shadow-xs'
		>
			{/* Post Card Header */}
			<div className='flex items-start justify-between'>
				<div className='flex items-center gap-3 min-w-0'>
					{post.user?.avatar ? (
						<img
							src={post.user.avatar}
							alt={post.user.name}
							className='w-11 h-11 rounded-full object-cover ring-2 ring-gray-100 shrink-0'
						/>
					) : (
						<div className='w-11 h-11 rounded-full bg-linear-to-br from-violet-400 to-indigo-600 flex items-center justify-center text-white font-semibold text-sm ring-2 ring-gray-100 shrink-0'>
							{initials}
						</div>
					)}

					<div className='min-w-0'>
						<h3 className='text-sm font-bold text-gray-900 truncate'>
							{post.user?.name}
						</h3>
						<p className='text-xs text-gray-500 truncate'>
							{post.user?.designation || post.user?.bio}
						</p>
						<p className='text-[10px] text-gray-400 mt-0.5'>
							{formatTimeAgo(post.createdAt)}
						</p>
					</div>
				</div>

				{/* Post Menu Options */}
				<div
					className='relative'
					ref={menuRef}
				>
					<button
						onClick={() => setShowMenu(!showMenu)}
						className='p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer'
					>
						<MoreHorizontal className='size-5' />
					</button>

					{showMenu && (
						<div className='absolute right-0 top-full mt-1.5 w-44 bg-white rounded-xl shadow-lg border border-gray-100 py-1.5 z-50 animate-in fade-in slide-in-from-top-2 duration-200'>
							<button
								onClick={() => {
									onUnsave(post.id);
									setShowMenu(false);
								}}
								className='w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-red-500 hover:bg-red-50 transition-colors cursor-pointer text-left font-semibold'
							>
								<BookmarkX className='size-4 text-red-400' />
								<span>Unsave Post</span>
							</button>
						</div>
					)}
				</div>
			</div>

			{/* Content */}
			<div className='text-sm text-gray-800 leading-relaxed whitespace-pre-wrap'>
				{post.content}
			</div>
			<TaggedUsersList post={post} />

			{/* Unified Media Slider */}
			{((post.images && post.images.length > 0) || post.image || post.video) && (
				<PostMediaSlider
					images={post.images && post.images.length > 0 ? post.images : (post.image ? [post.image] : [])}
					video={post.video}
				/>
			)}
			{/* Stats */}
			<div className='flex items-center justify-between text-xs text-gray-400 border-t border-gray-50 pt-3'>
				<span>
					{likeCount} {likeCount === 1 ? 'like' : 'likes'}
				</span>
				<span>{post.comments || 0} comments</span>
			</div>

			{/* Action buttons preview */}
			<div className='flex items-center border-t border-gray-100/60 pt-1 -mx-5 -mb-2'>
				<button
					onClick={handleLike}
					className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-semibold transition-colors cursor-pointer ${
						liked ? 'text-red-500 hover:bg-gray-50' : 'text-gray-500 hover:bg-gray-50 hover:text-red-500'
					}`}
				>
					<Heart className={`size-4.5 ${liked ? 'fill-red-500 text-red-500' : ''}`} />
					<span>Like</span>
				</button>
				<button
					onClick={() => onOpenComments(post)}
					className='flex-1 flex items-center justify-center gap-2 py-3 text-sm font-semibold text-gray-500 hover:bg-gray-50 hover:text-cyan-600 transition-colors cursor-pointer'
				>
					<MessageCircle className='size-4.5' />
					<span>Comment</span>
				</button>
				<button
					onClick={() => sharePost(post.id, addToast)}
					className='flex-1 flex items-center justify-center gap-2 py-3 text-sm font-semibold text-gray-500 hover:bg-gray-50 hover:text-blue-600 transition-colors rounded-br-3xl cursor-pointer'
				>
					<Share2 className='size-4.5' />
					<span>Share</span>
				</button>
			</div>

			<ImageModal
				isOpen={isImageModalOpen}
				onClose={() => setIsImageModalOpen(false)}
				images={post.images && post.images.length > 0 ? post.images : (post.image ? [post.image] : [])}
				initialIndex={selectedImageIndex}
			/>
		</article>
	);
}
