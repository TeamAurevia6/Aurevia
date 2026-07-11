import { useState, useEffect } from 'react';
import { Heart, MessageCircle, Share2, Pin, Calendar, MoreHorizontal, Edit, Trash2, Send } from 'lucide-react';
import api from '../../services/api';
import TaggedUsersList from '../Dashboard/Feed/TaggedUsersList';

export default function ScheduledPostCard({ post, onEdit, onDelete, onPostNow, isOwner, addToast }) {
	const [showMenu, setShowMenu] = useState(false);
	const [timeRemaining, setTimeRemaining] = useState('');

	useEffect(() => {
		if (!post.scheduledAt) return;

		const checkTime = () => {
			const now = new Date();
			const schedTime = new Date(post.scheduledAt);
			const diff = schedTime.getTime() - now.getTime();

			if (diff <= 0) {
				// Scheduled time reached! Trigger auto publish
				onPostNow(post.id, true); // true indicates auto-publish
				return;
			}

			// Format remaining time
			const minutes = Math.floor(diff / 60000);
			if (minutes < 60) {
				setTimeRemaining(`in ${minutes}m`);
			} else {
				const hours = Math.floor(minutes / 60);
				setTimeRemaining(`in ${hours}h ${minutes % 60}m`);
			}
		};

		checkTime();
		const interval = setInterval(checkTime, 10000); // check every 10s
		return () => clearInterval(interval);
	}, [post.scheduledAt, post.id, onPostNow]);

	if (!isOwner) return null;

	const initials = post.user?.name
		? post.user.name.split(' ').map((w) => w[0]).join('').slice(0, 2)
		: '?';

	return (
		<article className="rounded-3xl border border-cyan-200/30 bg-white/60 backdrop-blur-xs opacity-75 shadow-sm p-5 relative overflow-hidden transition-all duration-300">
			{/* Scheduled Header Info */}
			<div className="flex items-center justify-between border-b border-cyan-100/50 pb-2 mb-3">
				<div className="flex items-center gap-1.5 text-xs font-extrabold text-cyan-600">
					<Calendar className="size-3.5" />
					<span>Scheduled Post {timeRemaining}</span>
				</div>
				<span className="text-[10px] font-extrabold uppercase tracking-wider text-cyan-600 bg-cyan-50 px-2 py-0.5 rounded-md">
					Scheduled
				</span>
			</div>

			{/* Main Post Card Layout (Blurred) */}
			<div className="space-y-4 blur-[0.5px]">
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
								{post.user?.designation || post.user?.bio}
							</p>
						</div>
					</div>

					{/* 3-Dot Options Menu */}
					<div className="relative">
						<button
							onClick={() => setShowMenu(!showMenu)}
							className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 cursor-pointer"
						>
							<MoreHorizontal className="size-5" />
						</button>

						{showMenu && (
							<div className="absolute right-0 top-full mt-1.5 w-40 bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
								<button
									onClick={() => {
										onEdit(post);
										setShowMenu(false);
									}}
									className="w-full flex items-center gap-2 px-3 py-2 text-xs text-gray-700 hover:bg-gray-50 text-left font-medium cursor-pointer"
								>
									<Edit className="size-3.5 text-gray-400" />
									<span>Edit Post</span>
								</button>
								<button
									onClick={() => {
										onPostNow(post.id);
										setShowMenu(false);
									}}
									className="w-full flex items-center gap-2 px-3 py-2 text-xs text-cyan-600 hover:bg-cyan-50 text-left font-medium cursor-pointer"
								>
									<Send className="size-3.5" />
									<span>Post Now</span>
								</button>
								<button
									onClick={() => {
										if (window.confirm('Are you sure you want to delete this scheduled post?')) {
											onDelete(post.id);
										}
										setShowMenu(false);
									}}
									className="w-full flex items-center gap-2 px-3 py-2 text-xs text-red-500 hover:bg-red-50 text-left font-medium cursor-pointer border-t border-gray-50"
								>
									<Trash2 className="size-3.5 text-red-400" />
									<span>Delete Post</span>
								</button>
							</div>
						)}
					</div>
				</div>

				{/* Content */}
				<div className="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap">
					{post.content}
				</div>
				<TaggedUsersList post={post} />

				{/* Stats Footer Preview */}
				<div className="flex items-center border-t border-gray-100/60 pt-3 -mx-5 -mb-2 opacity-50 pointer-events-none">
					<div className="flex-1 flex items-center justify-center gap-2 py-2 text-xs font-semibold text-gray-400">
						<Heart className="size-4" />
						<span>Like</span>
					</div>
					<div className="flex-1 flex items-center justify-center gap-2 py-2 text-xs font-semibold text-gray-400">
						<MessageCircle className="size-4" />
						<span>Comment</span>
					</div>
					<div className="flex-1 flex items-center justify-center gap-2 py-2 text-xs font-semibold text-gray-400">
						<Share2 className="size-4" />
						<span>Share</span>
					</div>
				</div>
			</div>
		</article>
	);
}
