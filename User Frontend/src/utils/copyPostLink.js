export const copyPostLink = (postId, addToast) => {
	const postUrl = `${window.location.origin}/posts/${postId}`;
	navigator.clipboard.writeText(postUrl)
		.then(() => {
			addToast?.('Post link copied successfully', 'success');
		})
		.catch((err) => {
			console.error('Failed to copy link:', err);
			addToast?.('Failed to copy link', 'error');
		});
};
