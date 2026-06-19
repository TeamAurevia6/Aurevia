import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { eventApprovalService } from '../services/eventApprovalService';
import { useAdminNotifications } from './AdminNotificationContext';
import { toast } from 'sonner';

const EventContext = createContext(null);

export const useEvents = () => {
	const context = useContext(EventContext);
	if (!context) {
		throw new Error('useEvents must be used within an EventProvider');
	}
	return context;
};

export const EventProvider = ({ children }) => {
	const [state, setState] = useState({
		events: [],
		pendingEvents: [],
		selectedEvent: null,
		rejectionReason: '',
		loading: false,
	});

	const { notifications, loadNotifications } = useAdminNotifications();

	// Load all events (approved, pending, rejected)
	const loadAllEvents = useCallback(async () => {
		setState((prev) => ({ ...prev, loading: true }));
		try {
			const data = await eventApprovalService.getEvents();
			const pending = data.filter(e => e.status === 'pending');
			setState((prev) => ({
				...prev,
				events: data,
				pendingEvents: pending,
				loading: false,
			}));
		} catch (error) {
			console.error('Failed to load events:', error);
			setState((prev) => ({ ...prev, loading: false }));
		}
	}, []);

	// Retrieve pending events specifically
	const getPendingEvents = useCallback(async () => {
		setState((prev) => ({ ...prev, loading: true }));
		try {
			const pending = await eventApprovalService.getPendingEvents();
			setState((prev) => ({
				...prev,
				pendingEvents: pending,
				loading: false,
			}));
			return pending;
		} catch (error) {
			console.error('Failed to get pending events:', error);
			setState((prev) => ({ ...prev, loading: false }));
			return [];
		}
	}, []);

	// Load event details by ID
	const loadEventById = useCallback(async (id) => {
		setState((prev) => ({ ...prev, loading: true }));
		try {
			const event = await eventApprovalService.getEventById(id);
			setState((prev) => ({
				...prev,
				selectedEvent: event,
				loading: false,
			}));
			return event;
		} catch (error) {
			console.error('Failed to load event details:', error);
			setState((prev) => ({ ...prev, loading: false }));
			return null;
		}
	}, []);

	// Approve event handler
	const approveEvent = useCallback(async (id) => {
		setState((prev) => ({ ...prev, loading: true }));
		try {
			const res = await eventApprovalService.approveEvent(id);
			if (res.success) {
				toast.success('Event approved successfully');
				
				// Re-load list to reflect change immediately
				await loadAllEvents();
				
				// Force notifications reload
				if (loadNotifications) {
					loadNotifications(false);
				}
				
				// Trigger user frontends to reload by dispatching custom cookie event if they are in the same page
				window.dispatchEvent(new Event('aurevia_events_change'));
			}
			setState((prev) => ({ ...prev, loading: false }));
			return res;
		} catch (error) {
			toast.error(error.message || 'Failed to approve event');
			setState((prev) => ({ ...prev, loading: false }));
			return { success: false };
		}
	}, [loadAllEvents, loadNotifications]);

	// Reject event handler
	const rejectEvent = useCallback(async (id, reason) => {
		setState((prev) => ({ ...prev, loading: true }));
		try {
			const res = await eventApprovalService.rejectEvent(id, reason);
			if (res.success) {
				toast.success('Event rejected successfully');
				
				// Re-load list
				await loadAllEvents();
				
				// Force notifications reload
				if (loadNotifications) {
					loadNotifications(false);
				}
				
				window.dispatchEvent(new Event('aurevia_events_change'));
			}
			setState((prev) => ({ ...prev, loading: false }));
			return res;
		} catch (error) {
			toast.error(error.message || 'Failed to reject event');
			setState((prev) => ({ ...prev, loading: false }));
			return { success: false };
		}
	}, [loadAllEvents, loadNotifications]);

	// Automatically load events initially
	useEffect(() => {
		loadAllEvents();

		// Optional: poll/listen to sync events from cookie changes instantly
		const handleEventsSync = () => {
			loadAllEvents();
		};
		window.addEventListener('storage', handleEventsSync);
		return () => {
			window.removeEventListener('storage', handleEventsSync);
		};
	}, [loadAllEvents]);

	const value = {
		...state,
		approveEvent,
		rejectEvent,
		getPendingEvents,
		loadEventById,
		notifications,
		loadAllEvents
	};

	return (
		<EventContext.Provider value={value}>
			{children}
		</EventContext.Provider>
	);
};
