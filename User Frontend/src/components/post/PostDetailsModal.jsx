import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import api from '../../services/api';
import PostCard from '../Dashboard/Feed/PostCard';
import CommentModal from '../Dashboard/Comments/CommentModal';
import { getCurrentUser } from '../../services/authService';
import useToast from '../../hooks/useToast';
import Toast from '../shared/Toast';

export default function PostDetailsModal({ postId, onClose }) {
	const [post, setPost] = useState(null);
	const [currentUser] = useState(() => getCurrentUser());
	const [commentPost, setCommentPost] = useState(null);
	const { toasts, addToast, removeToast } = useToast();

	useEffect(() => {
		if (postId) {
			const fetchPost = async () => {
				try {
					const res = await api.get(`/api/posts/${postId}`);
					setPost(res.data);
				} catch (err) {
					console.error("Failed to fetch post details:", err);
				}
			};
			fetchPost();
		}
	}, [postId]);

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

	if (!post) {
		return (
			<div className="fixed inset-0 z-[100] flex items-center justify-center">
				<div className="absolute inset-0 bg-black/60 backdrop-blur-md" onClick={onClose} />
				<div className="relative w-full max-w-2xl mx-4 bg-white rounded-2xl p-8 shadow-2xl flex justify-center items-center">
					<p className="text-gray-500 font-semibold">Post not found or loading...</p>
				</div>
			</div>
		);
	}

	return (
		<div className="fixed inset-0 z-[90] flex items-center justify-center overflow-hidden py-10">
			{/* Backdrop */}
			<div className="fixed inset-0 bg-black/60 backdrop-blur-md z-0" onClick={onClose} />

			{/* Modal Container */}
			<div className="relative w-full max-w-2xl mx-4 bg-white rounded-2xl shadow-2xl z-10 flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">
				{/* Top-right close button */}
				<button
					onClick={onClose}
					className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors z-40 cursor-pointer"
					aria-label="Close modal"
				>
					<X className="size-5" />
				</button>

				{/* Scrollable post content wrapper */}
				<div className="overflow-y-auto p-4 md:p-6 flex-1 pt-12">
					<PostCard
						post={post}
						currentUser={currentUser}
						onOpenComments={setCommentPost}
						addToast={addToast}
					/>
				</div>

				{/* Nested Comment Modal */}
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
		</div>
	);
}
