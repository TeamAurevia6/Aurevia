import { useState, useEffect } from 'react';
import api from '../../../services/api';
import PostCard from './PostCard';
import WelcomeCard from './WelcomeCard';
import AlumniSuggestionCarousel from '../Suggestions/AlumniSuggestionCarousel';
import ProfileSuggestionCarousel from '../Suggestions/ProfileSuggestionCarousel';
import CommentModal from '../Comments/CommentModal';

/**
 * Feed — scrollable center feed.
 * Filters out current user's posts. Injects suggestion carousel after 2nd post.
 *
 * Props:
 *   currentUser – logged-in user object
 *   addToast    – toast notification helper
 */
export default function Feed({ currentUser, addToast }) {
	const [posts, setPosts] = useState([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(null);
	const [commentPost, setCommentPost] = useState(null); // post for comment modal

	useEffect(() => {
		const fetchPosts = async () => {
			try {
				setLoading(true);
				const res = await api.get('/api/posts');
				setPosts(res.data || []);
			} catch (err) {
				setError('Failed to load posts. Please try again.');
				console.error(err);
			} finally {
				setLoading(false);
			}
		};

		fetchPosts();

		window.addEventListener('aurevia_posts_change', fetchPosts);
		return () => {
			window.removeEventListener('aurevia_posts_change', fetchPosts);
		};
	}, []);

	const handleSync = async (userId) => {
		try {
			await api.post('/api/connections/request', { userId });
		} catch {
			addToast?.('Failed to send sync request', 'error');
		}
	};

	// Filter out own posts and posts from blocked users
	const filteredPosts = posts.filter((post) => {
		if (post.userId === currentUser?.id) return false;
		const authorId = post.user?.id || post.user?._id || post.userId;
		if (authorId) {
			const blockedIds = JSON.parse(localStorage.getItem('aurevia_blocked_user_ids') || '[]');
			if (blockedIds.includes(authorId.toString())) return false;
			if (localStorage.getItem(`aurevia_conn_${currentUser.id}_${authorId}`) === 'blocked') return false;
		}
		return true;
	});

	const role = currentUser?.role?.toLowerCase();

	// Skeleton loader
	if (loading) {
		return (
			<div className="space-y-4">
				<WelcomeCard currentUser={currentUser} />
				{[1, 2, 3].map((i) => (
					<div
						key={i}
						className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 animate-pulse"
					>
						<div className="flex items-center gap-3 mb-4">
							<div className="w-11 h-11 rounded-full bg-gray-200" />
							<div className="flex-1 space-y-2">
								<div className="h-3 bg-gray-200 rounded w-1/3" />
								<div className="h-2.5 bg-gray-100 rounded w-1/2" />
							</div>
						</div>
						<div className="space-y-2">
							<div className="h-3 bg-gray-100 rounded w-full" />
							<div className="h-3 bg-gray-100 rounded w-3/4" />
						</div>
					</div>
				))}
			</div>
		);
	}

	// Error state
	if (error) {
		return (
			<div className="space-y-4">
				<WelcomeCard currentUser={currentUser} />
				<div className="bg-white rounded-2xl shadow-sm border border-red-100 p-8 text-center">
					<p className="text-red-500 font-medium">{error}</p>
					<button
						onClick={() => window.location.reload()}
						className="mt-3 text-sm text-cyan-600 hover:text-cyan-700 font-medium"
					>
						Retry
					</button>
				</div>
			</div>
		);
	}

	// Empty state
	if (!filteredPosts.length) {
		return (
			<div className="space-y-4">
				<WelcomeCard currentUser={currentUser} />
				<div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
					<div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-50 flex items-center justify-center">
						<span className="text-3xl">📝</span>
					</div>
					<h3 className="text-lg font-semibold text-gray-800">
						No posts yet
					</h3>
					<p className="text-sm text-gray-500 mt-1">
						Follow more people to see their posts in your feed.
					</p>
				</div>
			</div>
		);
	}

	return (
		<div className="space-y-4">
			<WelcomeCard currentUser={currentUser} />

			{filteredPosts.map((post, index) => (
				<div key={post.id}>
					<PostCard
						post={post}
						currentUser={currentUser}
						onOpenComments={setCommentPost}
						onSync={handleSync}
						addToast={addToast}
					/>

					{/* Inject suggestion carousel after 2nd post */}
					{index === 1 && role === 'student' && (
						<div className="mt-4">
							<AlumniSuggestionCarousel addToast={addToast} />
						</div>
					)}
					{index === 1 && role === 'alumni' && (
						<div className="mt-4">
							<ProfileSuggestionCarousel addToast={addToast} />
						</div>
					)}
				</div>
			))}

			{/* Comment Modal */}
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
