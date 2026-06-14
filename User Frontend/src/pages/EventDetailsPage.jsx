import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useEvents } from '../context/EventContext';
import EventDetails from '../components/event/EventDetails';
import Toast from '../components/Toast';
import { ArrowLeft } from 'lucide-react';

export default function EventDetailsPage() {
	const { id } = useParams();
	const navigate = useNavigate();
	const { selectedEvent, loadEventById, loading } = useEvents();

	useEffect(() => {
		if (id) {
			loadEventById(id);
		}
	}, [id, loadEventById]);

	if (loading && !selectedEvent) {
		return (
			<div className="min-h-screen bg-linear-to-br from-[#83c8f5] via-[#eff4f9] to-[#83c8f5] text-white flex items-center justify-center">
				<div className="flex flex-col items-center gap-3 animate-pulse">
					<div className="h-10 w-10 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin" />
					<p className="text-gray-400 text-sm font-semibold">Loading event details...</p>
				</div>
			</div>
		);
	}

	if (!selectedEvent) {
		return (
			<div className="min-h-screen bg-linear-to-br from-[#83c8f5] via-[#eff4f9] to-[#83c8f5] text-white flex flex-col items-center justify-center p-6 text-center">
				<h3 className="text-2xl font-black text-white mb-2">Event Not Found</h3>
				<p className="text-gray-400 text-sm max-w-sm mb-6 font-semibold">
					The event details could not be found or the event may have been deleted.
				</p>
				<button
					onClick={() => navigate('/events')}
					className="inline-flex items-center gap-2 bg-white/5 border border-white/10 hover:bg-white/10 px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer"
				>
					<ArrowLeft size={14} />
					Back to Events List
				</button>
			</div>
		);
	}

	return (
		<div className="min-h-screen bg-linear-to-br from-[#83c8f5] via-[#eff4f9] to-[#83c8f5] text-white">
			{/* Toast System */}
			<Toast />

			<div className="max-w-6xl mx-auto px-4 py-8 md:py-12">
				{/* Consolidated Details view */}
				<EventDetails event={selectedEvent} />
			</div>
		</div>
	);
}
