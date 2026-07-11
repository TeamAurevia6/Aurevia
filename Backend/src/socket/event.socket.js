export const emitEventLive = (io, event) => {
	if (!io) return;
	const payload = {
		eventId: event._id || event.id,
		title: event.title || event.name,
		isLive: true,
		meetingLink: event.meetingLink,
		liveAt: event.liveAt,
	};
	io.emit('event_live', payload);
	io.emit('event_live_status', payload);
};

export const emitEventApproved = (io, event) => {
	if (!io) return;
	io.emit('event_approved', { eventId: event._id || event.id, event });
};

export default function registerEventHandlers(io, socket) {
	// Custom event socket subscriptions if needed
}
