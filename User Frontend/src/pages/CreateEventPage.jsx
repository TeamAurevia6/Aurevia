import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import EventForm from '../components/event/EventForm';
import Toast from '../components/Toast';
import { ArrowLeft } from 'lucide-react';
import { getCurrentUser } from '../services/authService';

export default function CreateEventPage() {
	const navigate = useNavigate();

	useEffect(() => {
		const user = getCurrentUser();
		if (user) {
			if (user.role !== 'alumni') {
				navigate('/events', { replace: true });
			}
		} else {
			navigate('/login', { replace: true });
		}
	}, [navigate]);

	return (
		<div className="min-h-screen bg-linear-to-br from-[#83c8f5] via-[#eff4f9] to-[#83c8f5] text-slate-800 py-12 px-4">
			{/* Toast Alerts */}
			<Toast />

			<div className="max-w-4xl mx-auto space-y-6">
				{/* Back button */}
				<button
					onClick={() => navigate('/events/my')}
					className="inline-flex items-center gap-1 text-xl font-bold text-cyan-800 hover:text-cyan-950 transition-colors cursor-pointer group"
				>
					<ArrowLeft size={20} className="mt-0.5 group-hover:-translate-x-1 transition-transform" />
					Back to Events Feed
				</button>

				{/* Creation Form */}
				<EventForm />
			</div>
		</div>
	);
}
