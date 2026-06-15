import { useParams, useNavigate } from 'react-router-dom';
import Dashboard from './Dashboard';
import PostDetailsModal from '../components/post/PostDetailsModal';

export default function PostSharePage() {
	const { postId } = useParams();
	const navigate = useNavigate();

	const handleClose = () => {
		navigate('/dashboard');
	};

	return (
		<div className="relative min-h-screen">
			{/* Dashboard in background */}
			<Dashboard />
			
			{/* PostDetailsModal overlay */}
			<PostDetailsModal postId={postId} onClose={handleClose} />
		</div>
	);
}
