import CommentItem from './CommentItem';

/**
 * CommentList — renders comments with pinned items first.
 *
 * Props:
 *   comments    – array of comment objects
 *   postUserId  – post owner's user id
 *   currentUser – logged-in user
 *   onReply     – (comment) => void
 *   onDelete    – (commentId) => void
 *   onPin       – (commentId) => void
 *   onEdit      – (commentId, newContent) => void
 *   addToast    – toast helper
 */
export default function CommentList({
	comments = [],
	postUserId,
	currentUser,
	onReply,
	onDelete,
	onPin,
	onEdit,
	addToast,
}) {
	// Sort: pinned first, then by original order
	const sorted = [...comments].sort((a, b) => {
		if (a.isPinned && !b.isPinned) return -1;
		if (!a.isPinned && b.isPinned) return 1;
		return 0;
	});

	if (!sorted.length) {
		return (
			<div className="flex-1 flex items-center justify-center py-12">
				<div className="text-center">
					<div className="w-12 h-12 mx-auto mb-3 rounded-full bg-gray-50 flex items-center justify-center">
						<span className="text-2xl">💬</span>
					</div>
					<p className="text-sm text-gray-400 font-medium">
						No comments yet
					</p>
					<p className="text-xs text-gray-300 mt-1">
						Be the first to share your thoughts!
					</p>
				</div>
			</div>
		);
	}

	return (
		<div className="flex-1 overflow-y-auto px-4 py-3 space-y-4">
			{sorted.map((comment) => (
				<CommentItem
					key={comment._id}
					comment={comment}
					postUserId={postUserId}
					currentUser={currentUser}
					onReply={onReply}
					onDelete={onDelete}
					onPin={onPin}
					onEdit={onEdit}
					addToast={addToast}
				/>
			))}
		</div>
	);
}
