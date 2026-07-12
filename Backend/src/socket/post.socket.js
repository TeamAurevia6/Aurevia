export const emitPostLike = (io, postId, likesCount, likesList) => {
	if (!io) return;
	io.emit('post_liked', { postId: postId.toString(), likes: likesCount, likesList });
};

export const emitCommentCreate = (io, postId, comment) => {
	if (!io) return;
	io.emit('comment_created', { postId: postId.toString(), comment });
};

export const emitPostUpdate = (io, postId, post) => {
	if (!io) return;
	io.emit('post_updated', { postId: postId.toString(), post });
};

export default function registerPostHandlers(io, socket) {
	// Custom post socket registrations
}
