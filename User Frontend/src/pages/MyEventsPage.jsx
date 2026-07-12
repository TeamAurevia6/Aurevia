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
import { isEventEnded } from '../lib/eventHelpers';

export default function MyEventsPage() {
	const navigate = useNavigate();
	const { myEvents, loadMyEvents, goLiveEvent, postEvent, loading } = useEvents();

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
		if (statusFilter === 'ended') return isEventEnded(e);
		return e.status === statusFilter && !isEventEnded(e);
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

	const handlePostTrigger = async (event) => {
		const currentUser = getCurrentUser();
		if (currentUser && currentUser.suspendedUntil && new Date(currentUser.suspendedUntil) > new Date()) {
			return;
		}

		if (event.mode === 'Online') {
			let link = event.meetingLink;
			if (!link || !link.trim().startsWith('http')) {
				link = window.prompt("A valid Meeting Link URL is mandatory to post this Online event. Please enter the link:");
				if (link === null) return; // user cancelled
				while (link !== null && (!link.trim() || !link.trim().startsWith('http'))) {
					link = window.prompt("Invalid Link. A valid URL (starting with http) is required to publish this event:");
					if (link === null) return; // user cancelled
				}
			}
			await postEvent(event.id, link.trim());
		} else {
			if (window.confirm(`Are you sure you want to publish the event "${event.title}"?`)) {
				await postEvent(event.id);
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
							onPost={handlePostTrigger}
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
