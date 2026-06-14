import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useEvents } from '../context/EventContext';
import Sidebar from "../components/Dashboard/Sidebar/Sidebar";
import MobileSidebar from "../components/Dashboard/Sidebar/MobileSidebar";
import EventHeader from '../components/event/EventHeader';
import EventListings from '../components/event/EventListings';
import EventForm from '../components/event/EventForm';
import LiveEventModal from '../components/event/LiveEventModal';
import Toast from '../components/Toast';
import { getCurrentUser } from "../services/authService";

export default function MyEventsPage() {
	const navigate = useNavigate();
	const { myEvents, loadMyEvents, goLiveEvent, loading } = useEvents();

	const [statusFilter, setStatusFilter] = useState('all'); // 'all', 'pending', 'approved'
	const [selectedEditEvent, setSelectedEditEvent] = useState(null);
	const [isEditOpen, setIsEditOpen] = useState(false);

	const [selectedLiveEvent, setSelectedLiveEvent] = useState(null);
	const [isLiveOpen, setIsLiveOpen] = useState(false);

	useEffect(() => {
		const user = getCurrentUser();
		if (user) {
			if (user.role !== "alumni") {
				navigate("/events", { replace: true });
				return;
			}
		} else {
			navigate("/login", { replace: true });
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

	const [currentUser] = useState(() => getCurrentUser());


	return (
		<div className="min-h-screen bg-gray-50/80">
			{/* Mobile sidebar + top bar */}
			<MobileSidebar currentUser={currentUser} />

			<div className="flex">
				{/* Left sidebar — desktop */}
				<Sidebar currentUser={currentUser} />

				{/* Center Feed */}
				<div className="flex-1 min-w-0 pt-16 lg:pt-0 bg-linear-to-br from-[#83c8f5] via-[#eff4f9] to-[#83c8f5]">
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
				</div>

				{/* Edit Event Details Modal */}
				{isEditOpen && (
					<EventForm
						key={selectedEditEvent?.id || "edit-modal"}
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
		</div>
	);
}
