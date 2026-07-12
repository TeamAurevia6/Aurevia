import { useState, useEffect } from 'react';
import { X, Save } from 'lucide-react';
import api from '../../services/api';

export default function EditPostModal({ isOpen, onClose, post, onSave, addToast }) {
	const [content, setContent] = useState('');
	const [isSaving, setIsSaving] = useState(false);

	useEffect(() => {
		if (isOpen && post) {
			setContent(post.content || '');
		}
	}, [isOpen, post]);

	if (!isOpen || !post) return null;

	const initialValue = post.content || '';
	const hasChanges = content.trim() !== initialValue.trim();

	const handleSubmit = async (e) => {
		e.preventDefault();
		if (!hasChanges) return;

		setIsSaving(true);
		try {
			const res = await api.patch(`/api/posts/${post.id}`, {
				content: content.trim()
			});
			if (res.data) {
				onSave(res.data);
				window.dispatchEvent(new Event('aurevia_posts_change'));
				addToast?.('Post updated successfully', 'success');
				onClose();
			}
		} catch (err) {
			console.error('Error saving post:', err);
			addToast?.('Failed to update post content', 'error');
		} finally {
			setIsSaving(false);
		}
	};

	return (
		<div className="fixed inset-0 z-9999 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs animate-in fade-in duration-200">
			<div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-gray-100 flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
				
				{/* Header */}
				<div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
					<h3 className="text-base font-bold text-gray-900">Edit Post Content</h3>
					<button
						onClick={onClose}
						className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
					>
						<X className="size-5" />
					</button>
				</div>

				{/* Body Form */}
				<form onSubmit={handleSubmit} className="p-6 space-y-4">
					<div>
						<label className="block text-xs font-bold text-gray-700 mb-2">Post Text Content</label>
						<textarea
							rows={5}
							value={content}
							onChange={(e) => setContent(e.target.value)}
							placeholder="What is on your mind?"
							className="w-full text-sm rounded-xl border border-gray-200 px-3.5 py-2.5 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 bg-white placeholder:text-gray-400 transition-all"
						/>
					</div>

					{/* Actions Footer */}
					<div className="flex justify-end gap-3 pt-2">
						<button
							type="button"
							onClick={onClose}
							className="px-4 py-2 border border-gray-200 hover:bg-gray-50 text-gray-700 text-sm font-semibold rounded-xl cursor-pointer transition-colors"
						>
							Cancel
						</button>
						<button
							type="submit"
							disabled={!hasChanges || isSaving}
							className={`inline-flex items-center gap-2 px-5 py-2 text-white text-sm font-semibold rounded-xl shadow-xs transition-all duration-200 ${
								hasChanges && !isSaving
									? 'bg-linear-to-r from-cyan-500 to-blue-600 hover:shadow-md hover:brightness-105 cursor-pointer active:scale-95'
									: 'bg-gray-300 cursor-not-allowed text-gray-500'
							}`}
						>
							<Save className="size-4" />
							<span>{isSaving ? 'Saving...' : 'Save Changes'}</span>
						</button>
					</div>
				</form>

			</div>
		</div>
	);
}
