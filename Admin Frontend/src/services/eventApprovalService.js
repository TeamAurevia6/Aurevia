import { mockEvents } from '../mock/mockEvents';

const getCookie = (name) => {
	const value = `; ${document.cookie}`;
	const parts = value.split(`; ${name}=`);
	if (parts.length === 2) return decodeURIComponent(parts.pop().split(';').shift());
	return null;
};

const setCookie = (name, value) => {
	let serialized = value;
	if (name === "aurevia_events_sync" && Array.isArray(value)) {
		serialized = value.map(e => {
			const banner = (e.bannerImage && e.bannerImage.startsWith('data:')) 
				? 'https://images.unsplash.com/photo-1591453089816-0fbb971b454c?w=600&h=300&fit=crop' 
				: e.bannerImage;
			return {
				id: e.id,
				_id: e._id || e.id,
				title: e.title,
				creatorName: e.creatorName || e.creator?.name,
				creatorId: e.creatorId || e.creator?.id,
				date: e.date,
				time: e.time,
				bannerImage: banner,
				mode: e.mode,
				meetingLink: e.meetingLink,
				location: e.location,
				capacity: e.maxCapacity || e.capacity || 100,
				status: e.status,
				isPosted: e.isPosted,
				isLive: e.isLive,
				about: e.about || e.description || "",
				description: e.description || e.about || "",
				topic: e.topic || "",
				agenda: e.agenda || [],
				hosts: e.hosts || [],
				speakers: e.speakers || [],
				creator: e.creator || { id: e.creatorId, name: e.creatorName }
			};
		});
	}
	document.cookie = `${name}=${encodeURIComponent(JSON.stringify(serialized))}; path=/; max-age=31536000`;
};

const getEventsFromStorage = () => {
	const cookieVal = getCookie("aurevia_events_sync");
	let localEvents = [];
	const localVal = localStorage.getItem("aurevia_events");
	if (!localVal) {
		localStorage.setItem("aurevia_events", JSON.stringify(mockEvents));
		localEvents = mockEvents;
	} else {
		try {
			localEvents = JSON.parse(localVal);
			let modified = false;
			mockEvents.forEach(me => {
				if (!localEvents.some(le => le.id === me.id)) {
					localEvents.push(me);
					modified = true;
				}
			});
			if (modified) {
				localStorage.setItem("aurevia_events", JSON.stringify(localEvents));
			}
		} catch (e) {
			localEvents = mockEvents;
		}
	}

	if (cookieVal) {
		try {
			const cookieEvents = JSON.parse(cookieVal);
			// Merge cookie events into local events
			const merged = localEvents.map(le => {
				const ce = cookieEvents.find(x => x.id === le.id);
				if (ce) {
					return {
						...le,
						...ce,
						status: ce.status,
						isPosted: ce.isPosted,
						isLive: ce.isLive !== undefined ? ce.isLive : le.isLive,
						meetingLink: ce.meetingLink !== undefined ? ce.meetingLink : le.meetingLink,
						rejectionReason: ce.rejectionReason !== undefined ? ce.rejectionReason : le.rejectionReason
					};
				}
				return le;
			});

			cookieEvents.forEach(ce => {
				if (!merged.some(le => le.id === ce.id)) {
					merged.push(ce);
				}
			});

			let modified = false;
			mockEvents.forEach(me => {
				if (!merged.some(le => le.id === me.id)) {
					merged.push(me);
					modified = true;
				}
			});

			localStorage.setItem("aurevia_events", JSON.stringify(merged));
			return merged;
		} catch (e) {
			console.error("Failed to merge cookie events in admin:", e);
		}
	}
	return localEvents;
};

const saveEventsToStorage = (events) => {
	localStorage.setItem("aurevia_events", JSON.stringify(events));
	setCookie("aurevia_events_sync", events);
};

const addUserNotificationSync = (type, data) => {
	try {
		const raw = getCookie('aurevia_user_notifications_sync');
		const list = raw ? JSON.parse(raw) : [];
		
		const newNotif = {
			id: `notif_sync_${Date.now()}`,
			_id: `notif_sync_${Date.now()}`,
			userId: data.creatorId,
			senderId: 'admin',
			type,
			title: type === 'eventApproved' ? 'Event Approved' : 'Event Rejected',
			message: data.message,
			rejectionReason: data.rejectionReason || '',
			relatedId: data.eventId,
			isRead: false,
			read: false,
			createdAt: new Date().toISOString(),
		};

		list.push(newNotif);
		setCookie('aurevia_user_notifications_sync', list);
	} catch (e) {
		console.error("Failed to add user notification sync:", e);
	}
};

const updateAdminNotificationRead = (eventId) => {
	// Sync admin notifications cookie
	try {
		const notifRaw = getCookie('aurevia_admin_notifications_sync');
		if (notifRaw) {
			let notifs = JSON.parse(notifRaw);
			notifs = notifs.map(n => {
				if ((n.type === 'eventApproval' || n.type === 'eventApprovalRequest') && n.eventData?.id === eventId) {
					return { ...n, isRead: true, actionTaken: true };
				}
				return n;
			});
			setCookie('aurevia_admin_notifications_sync', notifs);
		}
	} catch (e) {
		console.error(e);
	}

	// Sync admin notifications localStorage
	try {
		const storedNotifs = localStorage.getItem('aurevia_admin_notifications');
		if (storedNotifs) {
			let parsed = JSON.parse(storedNotifs);
			parsed = parsed.map(n => {
				if ((n.type === 'eventApproval' || n.type === 'eventApprovalRequest') && n.eventData?.id === eventId) {
					return { ...n, isRead: true, actionTaken: true };
				}
				return n;
			});
			localStorage.setItem('aurevia_admin_notifications', JSON.stringify(parsed));
		}
	} catch (e) {
		console.error(e);
	}

	window.dispatchEvent(new Event('aurevia_admin_notifications_change'));
};

export const eventApprovalService = {
	async getEvents() {
		await new Promise((resolve) => setTimeout(resolve, 300));
		return getEventsFromStorage();
	},

	async getPendingEvents() {
		await new Promise((resolve) => setTimeout(resolve, 300));
		const all = getEventsFromStorage();
		return all.filter(e => e.status === 'pending');
	},

	async getEventById(id) {
		await new Promise((resolve) => setTimeout(resolve, 200));
		const all = getEventsFromStorage();
		return all.find(e => e.id === id || e._id === id) || null;
	},

	async approveEvent(id) {
		await new Promise((resolve) => setTimeout(resolve, 400));
		const all = getEventsFromStorage();
		const index = all.findIndex(e => e.id === id || e._id === id);
		
		if (index === -1) {
			throw new Error("Event not found");
		}

		const event = all[index];
		event.status = 'approved';
		event.isPosted = true; // Make it visible to public
		saveEventsToStorage(all);

		// Send notification to creator
		addUserNotificationSync('eventApproved', {
			creatorId: event.creatorId || event.creator?.id,
			eventId: event.id,
			message: `Your event request has been approved.`
		});

		// Mark corresponding admin notification read
		updateAdminNotificationRead(event.id);

		return { success: true, event };
	},

	async rejectEvent(id, reason) {
		await new Promise((resolve) => setTimeout(resolve, 400));
		const all = getEventsFromStorage();
		const index = all.findIndex(e => e.id === id || e._id === id);
		
		if (index === -1) {
			throw new Error("Event not found");
		}

		const event = all[index];
		event.status = 'rejected';
		event.rejectionReason = reason;
		event.isPosted = false;
		saveEventsToStorage(all);

		// Send notification to creator
		addUserNotificationSync('eventRejected', {
			creatorId: event.creatorId || event.creator?.id,
			eventId: event.id,
			rejectionReason: reason,
			message: `Your event request was rejected.`
		});

		// Mark corresponding admin notification read
		updateAdminNotificationRead(event.id);

		return { success: true, event };
	}
};
