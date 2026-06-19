import { toast } from 'sonner';
import { copyPostLink } from './copyPostLink';

export const sharePost = (postId, addToast) => {
	if (sessionStorage.getItem('demoMode')) {
		toast.error('You are in Demo Mode. Changes are disabled.');
		return;
	}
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
