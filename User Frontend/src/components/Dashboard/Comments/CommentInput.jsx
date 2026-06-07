import { useState, useRef, useEffect } from 'react';
import { Send } from 'lucide-react';

/**
 * CommentInput — auto-expanding textarea with reply support.
 *
 * Props:
 *   onSubmit   – (content) => void
 *   replyingTo – { name } or null
 *   onCancelReply – () => void
 *   currentUser – logged-in user
 */
export default function CommentInput({
	onSubmit,
	replyingTo,
	onCancelReply,
	currentUser,
}) {
	const [content, setContent] = useState('');
	const textareaRef = useRef(null);

	// When entering reply mode, prefill @username
	useEffect(() => {
		if (replyingTo) {
			setContent(`@${replyingTo.user.name} `);
			textareaRef.current?.focus();
		}
	}, [replyingTo]);

	// Auto-expand textarea
	useEffect(() => {
		const el = textareaRef.current;
		if (el) {
			el.style.height = 'auto';
			el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
		}
	}, [content]);

	const handleSubmit = () => {
		const trimmed = content.trim();
		if (!trimmed) return;
		onSubmit(trimmed);
		setContent('');
	};

	const handleKeyDown = (e) => {
		if (e.key === 'Enter' && !e.shiftKey) {
			e.preventDefault();
			handleSubmit();
		}
	};

	const isEmpty = !content.trim();

	return (
		<div className="border-t border-gray-100 bg-white px-4 py-3">
			{replyingTo && (
				<div className="flex items-center justify-between mb-2 px-1">
					<span className="text-xs text-cyan-600 font-medium">
						Replying to @{replyingTo.user.name}
					</span>
					<button
						onClick={() => {
							onCancelReply?.();
							setContent('');
						}}
						className="text-xs text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
					>
						Cancel
					</button>
				</div>
			)}

			<div className="flex items-end gap-3">
				{/* Avatar */}
				<div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center text-white font-semibold text-xs shrink-0">
					{currentUser?.name?.[0] || 'U'}
				</div>

				{/* Input */}
				<div className="flex-1 relative">
					<textarea
						ref={textareaRef}
						value={content}
						onChange={(e) => setContent(e.target.value)}
						onKeyDown={handleKeyDown}
						placeholder="Write a comment..."
						rows={1}
						className="w-full resize-none rounded-xl border border-gray-200 bg-gray-50/80 px-4 py-2.5 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:border-cyan-300 focus:ring-2 focus:ring-cyan-100 transition-all duration-200"
					/>
				</div>

				{/* Submit */}
				<button
					onClick={handleSubmit}
					disabled={isEmpty}
					className={`p-2.5 rounded-xl transition-all duration-200 shrink-0 cursor-pointer ${isEmpty
						? 'bg-gray-100 text-gray-300 cursor-not-allowed'
						: 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md hover:shadow-lg hover:scale-105'
						}`}
				>
					<Send className="size-4" />
				</button>
			</div>
		</div>
	);
}
