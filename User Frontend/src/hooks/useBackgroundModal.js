import { useLocation, useNavigate } from 'react-router-dom';

export default function useBackgroundModal() {
	const location = useLocation();
	const navigate = useNavigate();
	const background = location.state?.background;

	const openPostModal = (postId) => {
		navigate(`/posts/${postId}`, { state: { background: location } });
	};

	const closePostModal = () => {
		if (background) {
			navigate(-1);
		} else {
			navigate('/dashboard');
		}
	};

	return {
		openPostModal,
		closePostModal,
		background,
		location,
	};
}
