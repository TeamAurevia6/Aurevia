import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useEvents } from '../context/EventContext';
import Sidebar from '../components/Sidebar';
import EventHeader from '../components/event/EventHeader';
import EventListings from '../components/event/EventListings';
import EventForm from '../components/event/EventForm';
import LiveEventModal from '../components/event/LiveEventModal';
import Toast from '../components/Toast';

export default function MyEventsPage() {
	const navigate = useNavigate();
	const { myEvents, loadMyEvents, goLiveEvent, loading } = useEvents();

	const [statusFilter, setStatusFilter] = useState('all'); // 'all', 'pending', 'approved'
	const [selectedEditEvent, setSelectedEditEvent] = useState(null);
	const [isEditOpen, setIsEditOpen] = useState(false);

	const [selectedLiveEvent, setSelectedLiveEvent] = useState(null);
	const [isLiveOpen, setIsLiveOpen] = useState(false);

	useEffect(() => {
		const userStr = localStorage.getItem('user');
		if (userStr) {
			try {
				const user = JSON.parse(userStr);
				if (user.role !== 'alumni') {
					navigate('/events', { replace: true });
					return;
				}
			} catch {
				navigate('/login', { replace: true });
				return;
			}
		} else {
			navigate('/login', { replace: true });
			return;
		}

		loadMyEvents();
	}, [navigate, loadMyEvents]);

	// Filter own events
	const displayedEvents = myEvents.filter((e) => {
		if (statusFilter === 'all') return true;
		return e.status === statusFilter;
	});

	// Trigger Edit modal opening
	const handleEditTrigger = (event) => {
		setSelectedEditEvent(event);
		setIsEditOpen(true);
	};

	// Trigger Go Live modal or direct API call
	const handleGoLiveTrigger = async (event) => {
		if (event.mode === 'Online') {
			setSelectedLiveEvent(event);
			setIsLiveOpen(true);
		} else {
			if (window.confirm(`Mark offline event "${event.title}" as Live?`)) {
				await goLiveEvent(event.id);
			}
		}
	};

	return (
		<div className="min-h-screen bg-slate-950 text-white flex">
			{/* Shared Sidebar */}
			<Sidebar />

			{/* Center Feed */}
			<div className="flex-grow md:pl-64 flex flex-col min-h-screen">
				{/* Toasts */}
				<Toast />

				<main className="flex-1 p-6 md:p-8 space-y-6 max-w-7xl mx-auto w-full">
					{/* Top Header */}
					<EventHeader 
						activeTab="my" 
						isAlumni={true} 
						title="Event Manager" 
						quote="Manage and track your created events" 
						showStatusFilters={true}
						statusFilter={statusFilter}
						setStatusFilter={setStatusFilter}
					/>

					{/* Events list / Empty State */}
					<EventListings 
						events={displayedEvents} 
						loading={loading} 
						isAlumni={true} 
						isManagementView={true}
						onEdit={handleEditTrigger}
						onGoLive={handleGoLiveTrigger}
						statusFilter={statusFilter}
					/>
				</main>

				{/* Simple Footer */}
				<footer className="py-6 border-t border-white/5 text-center text-xs text-gray-500 font-semibold bg-slate-950">
					© 2026 Aurevia Network. Connect, Collaborate, Innovate.
				</footer>
			</div>

			{/* Edit Event Details Modal */}
			{isEditOpen && (
				<EventForm
					key={selectedEditEvent?.id || 'edit-modal'}
					event={selectedEditEvent}
					isModal={true}
					onClose={() => {
						setIsEditOpen(false);
						setSelectedEditEvent(null);
					}}
				/>
			)}

			{/* Go Live Meeting Link Prompt Modal */}
			<LiveEventModal
				event={selectedLiveEvent}
				isOpen={isLiveOpen}
				onClose={() => {
					setIsLiveOpen(false);
					setSelectedLiveEvent(null);
				}}
			/>
		</div>
	);
}
