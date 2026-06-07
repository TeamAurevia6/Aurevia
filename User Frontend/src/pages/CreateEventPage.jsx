import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import EventForm from '../components/event/EventForm';
import Toast from '../components/Toast';
import { ArrowLeft } from 'lucide-react';

export default function CreateEventPage() {
	const navigate = useNavigate();

	useEffect(() => {
		const userStr = localStorage.getItem('user');
		if (userStr) {
			try {
				const user = JSON.parse(userStr);
				if (user.role !== 'alumni') {
					navigate('/events', { replace: true });
				}
			} catch {
				navigate('/login', { replace: true });
			}
		} else {
			navigate('/login', { replace: true });
		}
	}, [navigate]);

	return (
		<div className="min-h-screen bg-slate-950 text-white py-12 px-4">
			{/* Toast Alerts */}
			<Toast />

			<div className="max-w-4xl mx-auto space-y-6">
				{/* Back button */}
				<button
					onClick={() => navigate('/events')}
					className="inline-flex items-center gap-2 text-sm font-bold text-cyan-300 hover:text-white transition-colors cursor-pointer group"
				>
					<ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
					Back to Events Feed
				</button>

				{/* Creation Form */}
				<EventForm />
			</div>
		</div>
	);
}
