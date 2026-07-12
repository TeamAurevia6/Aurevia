import { useState } from 'react';
import { Heart, Reply } from 'lucide-react';
import { formatTimeAgo } from '../../../utils/formatTimeAgo';

/**
 * ReplyItem — indented reply under a comment.
 *
 * Props:
 *   reply     – reply data object
 *   onLike    – (replyId) => void
 *   addToast  – toast helper
 */
export default function ReplyItem({ reply, onLike, addToast }) {
	const [liked, setLiked] = useState(reply.isLiked || false);
	const [likeCount, setLikeCount] = useState(reply.likes || 0);

	const handleLike = async () => {
		const willLike = !liked;
		setLiked(willLike);
		setLikeCount((prev) => (willLike ? prev + 1 : Math.max(0, prev - 1)));
		try {
			if (onLike) {
				await onLike(reply._id);
			}
		} catch (err) {
			console.error("Failed to like reply:", err);
			setLiked(!willLike);
			setLikeCount((prev) => (!willLike ? prev + 1 : Math.max(0, prev - 1)));
		}
	};

	const initials = reply.user?.name
		? reply.user.name
				.split(' ')
				.map((w) => w[0])
				.join('')
				.slice(0, 2)
				.toUpperCase()
		: '?';

	return (
		<div className="flex gap-2.5 ml-10 mt-2 group">
			{/* Avatar */}
			<div className="w-7 h-7 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white font-semibold text-[10px] shrink-0 overflow-hidden">
				{reply.user?.avatar || reply.user?.profileImage ? (
					<img
						src={reply.user.avatar || reply.user.profileImage}
						alt={reply.user.name}
						className="w-full h-full object-cover"
					/>
				) : (
					<span>{initials}</span>
				)}
			</div>

			{/* Content */}
			<div className="flex-1 min-w-0">
				<div className="bg-gray-50/80 rounded-xl px-3 py-2">
					<p className="text-xs font-semibold text-gray-900">
						{reply.user?.name}
					</p>
					<p className="text-xs text-gray-700 mt-0.5 leading-relaxed">
						{reply.content}
					</p>
				</div>

				{/* Actions */}
				<div className="flex items-center gap-4 mt-1 px-1">
					<span className="text-[10px] text-gray-400">
						{formatTimeAgo(reply.createdAt)}
					</span>
					<button
						onClick={handleLike}
						className={`flex items-center gap-1 text-[10px] font-medium transition-colors cursor-pointer ${
							liked ? 'text-red-500' : 'text-gray-400 hover:text-red-400'
						}`}
					>
						<Heart
							className={`size-3 ${liked ? 'fill-red-500' : ''}`}
						/>
						{likeCount > 0 && likeCount}
					</button>
				</div>
			</div>
		</div>
	);
}
