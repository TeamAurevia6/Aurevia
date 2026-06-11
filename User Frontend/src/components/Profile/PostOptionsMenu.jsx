import { useState, useRef, useEffect } from 'react';
import { MoreHorizontal, Pin, Edit, Trash2, Link as LinkIcon, AlertCircle } from 'lucide-react';

export default function PostOptionsMenu({ post, onPin, onEdit, onDelete, addToast }) {
	const [isOpen, setIsOpen] = useState(false);
	const [showConfirmDelete, setShowConfirmDelete] = useState(false);
	const menuRef = useRef(null);

	useEffect(() => {
		const handleOutsideClick = (e) => {
			if (menuRef.current && !menuRef.current.contains(e.target)) {
				setIsOpen(false);
				setShowConfirmDelete(false);
			}
		};
		if (isOpen) {
			document.addEventListener('mousedown', handleOutsideClick);
		}
		return () => document.removeEventListener('mousedown', handleOutsideClick);
	}, [isOpen]);

	const handleCopyLink = () => {
		const postUrl = `${window.location.origin}/post/${post.id}`;
		navigator.clipboard.writeText(postUrl)
			.then(() => {
				addToast?.('Post link copied!', 'success');
			})
			.catch(() => {
				addToast?.('Failed to copy link', 'error');
			});
		setIsOpen(false);
	};

	const handlePin = () => {
		onPin(post.id);
		setIsOpen(false);
	};

	const handleEdit = () => {
		onEdit(post);
		setIsOpen(false);
	};

	const handleDelete = () => {
		if (window.confirm('Are you sure you want to delete this post?')) {
			onDelete(post.id);
		}
		setIsOpen(false);
	};

	return (
		<div className="relative" ref={menuRef}>
			<button
				onClick={() => setIsOpen(!isOpen)}
				className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
				aria-label="Post options"
			>
				<MoreHorizontal className="size-5" />
			</button>

			{isOpen && (
				<div className="absolute right-0 top-full mt-1.5 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-1.5 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
					<div className="space-y-0.5">
						<button
							onClick={handlePin}
							className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-gray-700 hover:bg-cyan-50/60 transition-colors cursor-pointer text-left font-medium"
						>
							<Pin className={`size-3.5 ${post.isPinned ? 'fill-cyan-500 text-cyan-600' : 'text-gray-400'}`} />
							<span>{post.isPinned ? 'Unpin Post' : 'Pin Post'}</span>
						</button>

						<button
							onClick={handleEdit}
							className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-gray-700 hover:bg-cyan-50/60 transition-colors cursor-pointer text-left font-medium"
						>
							<Edit className="size-3.5 text-gray-400" />
							<span>Edit Post</span>
						</button>

						<button
							onClick={handleDelete}
							className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-red-500 hover:bg-red-50 transition-colors cursor-pointer text-left font-medium"
						>
							<Trash2 className="size-3.5 text-red-400" />
							<span>Delete Post</span>
						</button>

						<button
							onClick={handleCopyLink}
							className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-gray-700 hover:bg-cyan-50/60 transition-colors cursor-pointer text-left font-medium border-t border-gray-50"
						>
							<LinkIcon className="size-3.5 text-gray-400" />
							<span>Copy Post Link</span>
						</button>
					</div>
				</div>
			)}
		</div>
	);
}
