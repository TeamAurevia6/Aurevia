import { createContext, useContext, useState, useMemo, useCallback } from 'react';
import  api  from '../services/api.js';
import { isEventEnded } from '../lib/eventHelpers.js';
import { getCurrentUser } from '../services/authService';

const EventContext = createContext();

export function EventProvider({ children }) {
	const [state, setState] = useState({
		events: [],
		selectedEvent: null,
		registeredEvents: [],
		myEvents: [],
		searchQuery: '',
		eventTypeFilter: 'all', // 'all', 'online', 'offline'
		statusFilter: 'all',    // 'all', 'pending', 'approved'
		loading: false,
	});

	// Toast notification system state
	const [toasts, setToasts] = useState([]);

	const addToast = useCallback((message, type = 'success') => {
		const id = Date.now();
		setToasts((prev) => [...prev, { id, message, type }]);
		setTimeout(() => {
			setToasts((prev) => prev.filter((t) => t.id !== id));
		}, 3000);
	}, []);

	const removeToast = useCallback((id) => {
		setToasts((prev) => prev.filter((t) => t.id !== id));
	}, []);

	// Load all approved events
	const loadEvents = useCallback(async () => {
		setState((prev) => ({ ...prev, loading: true }));
		try {
			const eventsList = await api.events.list();
			const registered = await api.events.registered();
			setState((prev) => ({
				...prev,
				events: eventsList,
				registeredEvents: registered,
				loading: false,
			}));
		} catch (error) {
			addToast(error.message || 'Failed to load events', 'error');
			setState((prev) => ({ ...prev, loading: false }));
		}
	}, [addToast]);

	// Load alumni created events
	const loadMyEvents = useCallback(async () => {
		setState((prev) => ({ ...prev, loading: true }));
		try {
			const my = await api.events.myEvents();
			setState((prev) => ({
				...prev,
				myEvents: my,
				loading: false,
			}));
		} catch (error) {
			addToast(error.message || 'Failed to load your events', 'error');
			setState((prev) => ({ ...prev, loading: false }));
		}
	}, [addToast]);

	// Load details of a single event
	const loadEventById = useCallback(async (id) => {
		setState((prev) => ({ ...prev, loading: true }));
		try {
			const event = await api.events.getById(id);
			const registered = await api.events.registered();
			setState((prev) => ({
				...prev,
				selectedEvent: event,
				registeredEvents: registered,
				loading: false,
			}));
			return event;
		} catch (error) {
			addToast(error.message || 'Failed to load event details', 'error');
			setState((prev) => ({ ...prev, loading: false }));
			return null;
		}
	}, [addToast]);

	// Create a new event
	const createEvent = useCallback(async (payload) => {
		const currentUser = getCurrentUser();
		if (currentUser && currentUser.suspendedUntil && new Date(currentUser.suspendedUntil) > new Date()) {
			addToast('Your account is suspended. Action disabled.', 'error');
			return { success: false };
		}
		setState((prev) => ({ ...prev, loading: true }));
		try {
			const res = await api.events.create(payload);
			if (res.success) {
				addToast('Event created successfully! Sent for approval.', 'success');
				await loadMyEvents();
			}
			setState((prev) => ({ ...prev, loading: false }));
			return res;
		} catch (error) {
			addToast(error.message || 'Failed to create event', 'error');
			setState((prev) => ({ ...prev, loading: false }));
			return { success: false };
		}
	}, [loadMyEvents, addToast]);

	// Edit event details
	const updateEvent = useCallback(async (id, payload) => {
		const currentUser = getCurrentUser();
		if (currentUser && currentUser.suspendedUntil && new Date(currentUser.suspendedUntil) > new Date()) {
			addToast('Your account is suspended. Action disabled.', 'error');
			return { success: false };
		}
		setState((prev) => ({ ...prev, loading: true }));
		try {
			const res = await api.events.update(id, payload);
			if (res.success) {
				addToast('Event updated successfully!', 'success');
				if (state.selectedEvent && state.selectedEvent.id === id) {
					setState((prev) => ({ ...prev, selectedEvent: res.event }));
				}
				await loadMyEvents();
				await loadEvents();
			}
			setState((prev) => ({ ...prev, loading: false }));
			return res;
		} catch (error) {
			addToast(error.message || 'Failed to update event', 'error');
			setState((prev) => ({ ...prev, loading: false }));
			return { success: false };
		}
	}, [state.selectedEvent, loadMyEvents, loadEvents, addToast]);

	// Go Live
	const goLiveEvent = useCallback(async (id, meetingLink) => {
		const currentUser = getCurrentUser();
		if (currentUser && currentUser.suspendedUntil && new Date(currentUser.suspendedUntil) > new Date()) {
			addToast('Your account is suspended. Action disabled.', 'error');
			return { success: false };
		}
		setState((prev) => ({ ...prev, loading: true }));
		try {
			const res = await api.events.goLive(id, meetingLink);
			if (res.success) {
				addToast('Event is now LIVE!', 'success');
				if (state.selectedEvent && state.selectedEvent.id === id) {
					setState((prev) => ({ ...prev, selectedEvent: res.event }));
				}
				await loadMyEvents();
				await loadEvents();
			}
			setState((prev) => ({ ...prev, loading: false }));
			return res;
		} catch (error) {
			addToast(error.message || 'Failed to launch live event', 'error');
			setState((prev) => ({ ...prev, loading: false }));
			return { success: false };
		}
	}, [state.selectedEvent, loadMyEvents, loadEvents, addToast]);

	// Post Event
	const postEvent = useCallback(async (id, meetingLink) => {
		const currentUser = getCurrentUser();
		if (currentUser && currentUser.suspendedUntil && new Date(currentUser.suspendedUntil) > new Date()) {
			addToast('Your account is suspended. Action disabled.', 'error');
			return { success: false };
		}
		setState((prev) => ({ ...prev, loading: true }));
		try {
			const res = await api.events.postEvent(id, meetingLink);
			if (res.success) {
				addToast('Event posted successfully!', 'success');
				if (state.selectedEvent && state.selectedEvent.id === id) {
					setState((prev) => ({ ...prev, selectedEvent: res.event }));
				}
				await loadMyEvents();
				await loadEvents();
			}
			setState((prev) => ({ ...prev, loading: false }));
			return res;
		} catch (error) {
			addToast(error.message || 'Failed to post event', 'error');
			setState((prev) => ({ ...prev, loading: false }));
			return { success: false };
		}
	}, [state.selectedEvent, loadMyEvents, loadEvents, addToast]);

	// Simulate Admin Approval
	const simulateApprove = useCallback(async (id) => {
		setState((prev) => ({ ...prev, loading: true }));
		try {
			const res = await api.events.simulateApprove(id);
			if (res.success) {
				addToast('Admin approval simulated successfully!', 'success');
				if (state.selectedEvent && state.selectedEvent.id === id) {
					setState((prev) => ({ ...prev, selectedEvent: res.event }));
				}
				await loadMyEvents();
				await loadEvents();
			}
			setState((prev) => ({ ...prev, loading: false }));
			return res;
		} catch (error) {
			addToast(error.message || 'Failed to simulate admin approval', 'error');
			setState((prev) => ({ ...prev, loading: false }));
			return { success: false };
		}
	}, [state.selectedEvent, loadMyEvents, loadEvents, addToast]);

	// Delete event
	const deleteEvent = useCallback(async (id) => {
		const currentUser = getCurrentUser();
		if (currentUser && currentUser.suspendedUntil && new Date(currentUser.suspendedUntil) > new Date()) {
			addToast('Your account is suspended. Action disabled.', 'error');
			return { success: false };
		}
		setState((prev) => ({ ...prev, loading: true }));
		try {
			const res = await api.events.delete(id);
			if (res.success) {
				addToast('Event deleted successfully!', 'success');
				await loadMyEvents();
				await loadEvents();
			}
			setState((prev) => ({ ...prev, loading: false }));
			return res;
		} catch (error) {
			addToast(error.message || 'Failed to delete event', 'error');
			setState((prev) => ({ ...prev, loading: false }));
			return { success: false };
		}
	}, [loadMyEvents, loadEvents, addToast]);

	// Register for event
	const registerForEvent = useCallback(async (id) => {
		const currentUser = getCurrentUser();
		if (currentUser && currentUser.suspendedUntil && new Date(currentUser.suspendedUntil) > new Date()) {
			addToast('Your account is suspended. Action disabled.', 'error');
			return { success: false };
		}
		setState((prev) => ({ ...prev, loading: true }));
		try {
			const res = await api.events.register(id);
			if (res.success) {
				addToast('Registered successfully!', 'success');
				await loadEvents();
				if (state.selectedEvent && state.selectedEvent.id === id) {
					const updated = await api.events.getById(id);
					setState((prev) => ({ ...prev, selectedEvent: updated }));
				}
			}
			setState((prev) => ({ ...prev, loading: false }));
			return res;
		} catch (error) {
			addToast(error.message || 'Registration failed', 'error');
			setState((prev) => ({ ...prev, loading: false }));
			return { success: false };
		}
	}, [state.selectedEvent, loadEvents, addToast]);

	// Set Filters
	const setSearchQuery = useCallback((query) => {
		setState((prev) => ({ ...prev, searchQuery: query }));
	}, []);

	const setEventTypeFilter = useCallback((filter) => {
		setState((prev) => ({ ...prev, eventTypeFilter: filter }));
	}, []);

	const setStatusFilter = useCallback((filter) => {
		setState((prev) => ({ ...prev, statusFilter: filter }));
	}, []);

	// Run filters when searchQuery, eventTypeFilter, or events list change
	const filteredEvents = useMemo(() => {
		let result = [...state.events];

		// Filter out ended events
		result = result.filter((e) => !isEventEnded(e));

		// Filter by mode
		if (state.eventTypeFilter !== 'all') {
			result = result.filter(
				(e) => e.mode.toLowerCase() === state.eventTypeFilter.toLowerCase()
			);
		}

		// Filter by Search Query
		if (state.searchQuery.trim()) {
			const query = state.searchQuery.toLowerCase();
			result = result.filter((e) => {
				const matchesTitle = e.title.toLowerCase().includes(query);
				const matchesHost = e.hosts?.some((h) => h.name.toLowerCase().includes(query));
				const matchesSpeaker = e.speakers?.some((s) => s.name.toLowerCase().includes(query));
				const matchesDescription = e.description?.toLowerCase().includes(query);
				return matchesTitle || matchesHost || matchesSpeaker || matchesDescription;
			});
		}

		// Sort: Live events first, then upcoming (by date)
		result.sort((a, b) => {
			if (a.isLive && !b.isLive) return -1;
			if (!a.isLive && b.isLive) return 1;
			return new Date(a.date) - new Date(b.date);
		});

		return result;
	}, [state.events, state.searchQuery, state.eventTypeFilter]);

	return (
		<EventContext.Provider
			value={{
				...state,
				filteredEvents,
				toasts,
				addToast,
				removeToast,
				loadEvents,
				loadMyEvents,
				loadEventById,
				createEvent,
				updateEvent,
				goLiveEvent,
				postEvent,
				simulateApprove,
				deleteEvent,
				registerForEvent,
				setSearchQuery,
				setEventTypeFilter,
				setStatusFilter,
			}}
		>
			{children}
		</EventContext.Provider>
	);
}

// eslint-disable-next-line react-refresh/only-export-components
export function useEvents() {
	const context = useContext(EventContext);
	if (!context) {
		throw new Error('useEvents must be used within an EventProvider');
	}
	return context;
}
