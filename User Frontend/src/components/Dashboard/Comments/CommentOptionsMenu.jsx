import { useState, useRef, useEffect } from 'react';
import { MoreHorizontal, Pin, Trash2, Flag, Pencil } from 'lucide-react';

/**
 * CommentOptionsMenu — 3-dot dropdown with context-aware options.
 *
 * Props:
 *   isPostOwner    – whether current user owns the post
 *   isCommentOwner – whether current user owns this comment
 *   isPinned       – whether this comment is pinned
 *   onPin          – () => void
 *   onDelete       – () => void
 *   onReport       – () => void
 *   onEdit         – () => void
 */
export default function CommentOptionsMenu({
	isPostOwner,
	isCommentOwner,
	isPinned,
	onPin,
	onDelete,
	onReport,
	onEdit,
}) {
	const [open, setOpen] = useState(false);
	const ref = useRef(null);

	useEffect(() => {
		const handler = (e) => {
			if (ref.current && !ref.current.contains(e.target)) setOpen(false);
		};
		if (open) document.addEventListener('mousedown', handler);
		return () => document.removeEventListener('mousedown', handler);
	}, [open]);

	const items = [];

	if (isPostOwner) {
		items.push({
			label: isPinned ? 'Unpin Comment' : 'Pin Comment',
			icon: Pin,
			onClick: onPin,
		});
		items.push({
			label: 'Delete Comment',
			icon: Trash2,
			onClick: onDelete,
			danger: true,
		});
		items.push({
			label: 'Report',
			icon: Flag,
			onClick: onReport,
			danger: true,
		});
	} else if (isCommentOwner) {
		items.push({
			label: 'Edit Comment',
			icon: Pencil,
			onClick: onEdit,
		});
		items.push({
			label: 'Delete Comment',
			icon: Trash2,
			onClick: onDelete,
			danger: true,
		});
	} else {
		items.push({
			label: 'Report',
			icon: Flag,
			onClick: onReport,
			danger: true,
		});
	}

	return (
		<div className="relative" ref={ref}>
			<button
				onClick={() => setOpen(!open)}
				className="p-1 rounded-md hover:bg-gray-100 transition-colors opacity-0 group-hover:opacity-100 cursor-pointer"
				aria-label="Comment options"
			>
				<MoreHorizontal className="size-4 text-gray-400" />
			</button>

			{open && (
				<div className="absolute right-0 top-full mt-1 w-44 bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-30">
					{items.map((item) => (
						<button
							key={item.label}
							onClick={() => {
								setOpen(false);
								item.onClick?.();
							}}
							className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
								item.danger
									? 'text-red-500 hover:bg-red-50'
									: 'text-gray-700 hover:bg-gray-50'
							}`}
						>
							<item.icon className="size-3.5" />
							<span>{item.label}</span>
						</button>
					))}
				</div>
			)}
		</div>
	);
}
