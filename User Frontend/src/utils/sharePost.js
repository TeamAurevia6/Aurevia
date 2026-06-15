import { copyPostLink } from './copyPostLink';

export const sharePost = (postId, addToast) => {
	if (navigator.share) {
		const postUrl = `${window.location.origin}/posts/${postId}`;
		navigator.share({
			title: 'Aurevia Post',
			url: postUrl,
		})
		.catch((err) => {
			if (err.name !== 'AbortError') {
				copyPostLink(postId, addToast);
			}
		});
	} else {
		copyPostLink(postId, addToast);
	}
};
