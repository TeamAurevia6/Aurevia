import Event from '../models/Event.js';
import Notification from '../models/Notification.js';
import AdminNotification from '../models/AdminNotification.js';
import User from '../models/User.js';
import { emitEventLive, emitEventApproved } from '../socket/event.socket.js';
import { sendRealtimeNotification } from '../socket/notification.socket.js';

// Helper to parse event start DateTime
const getEventStartDateTime = (dateStr, timeStr) => {
	try {
		// timeStr is like "07:00 PM – 9:45 PM" or "07:00 PM"
		const cleanTime = timeStr.split('–')[0].split('-')[0].trim();
		return new Date(`${dateStr} ${cleanTime}`);
	} catch (e) {
		return new Date(dateStr);
	}
};

// GET /api/events - Get general events list (approved and posted only)
export const getEvents = async (req, res) => {
	try {
		if (req.userRole === 'admin') {
			return res.status(200).json([]);
		}

		const events = await Event.find({ status: 'approved', isPosted: true })
			.sort({ date: 1 })
			.lean();

		// Add custom population field mapping for client compatibility
		const mapped = events.map(e => ({
			...e,
			id: e._id,
			name: e.title,
			bannerImage: e.bannerImage,
			maxCapacity: e.capacity,
			registeredCount: e.registeredUsers.length,
		}));

		res.status(200).json(mapped);
	} catch (error) {
		console.error('Error getting events:', error.message);
		res.status(500).json({ message: 'Server error' });
	}
};

// GET /api/events/upcoming - Get upcoming events (approved, posted, not ended, not live)
export const getUpcomingEvents = async (req, res) => {
	try {
		if (req.userRole === 'admin') {
			return res.status(200).json([]);
		}

		const now = new Date();
		const events = await Event.find({
			status: 'approved',
			isPosted: true,
			isLive: false,
		}).sort({ date: 1 }).lean();

		// Filter out ended events
		const filtered = events.filter(e => {
			const start = getEventStartDateTime(e.date, e.time);
			return start > now;
		});

		const mapped = filtered.map(e => ({
			...e,
			id: e._id,
			name: e.title,
			bannerImage: e.bannerImage,
			maxCapacity: e.capacity,
			registeredCount: e.registeredUsers.length,
		}));

		res.status(200).json(mapped);
	} catch (error) {
		console.error('Error getting upcoming events:', error.message);
		res.status(500).json({ message: 'Server error' });
	}
};

// GET /api/events/my - Get events created by current user
export const getMyEvents = async (req, res) => {
	try {
		const myId = req.userId;
		const events = await Event.find({ creatorId: myId })
			.sort({ createdAt: -1 })
			.lean();

		const mapped = events.map(e => ({
			...e,
			id: e._id,
			name: e.title,
			bannerImage: e.bannerImage,
			maxCapacity: e.capacity,
			registeredCount: e.registeredUsers.length,
		}));

		res.status(200).json(mapped);
	} catch (error) {
		console.error('Error getting my events:', error.message);
		res.status(500).json({ message: 'Server error' });
	}
};

// GET /api/events/registered - Get events user registered for
export const getRegisteredEvents = async (req, res) => {
	try {
		const myId = req.userId;
		const events = await Event.find({ registeredUsers: myId })
			.sort({ date: 1 })
			.lean();

		const mapped = events.map(e => ({
			...e,
			id: e._id,
			name: e.title,
			bannerImage: e.bannerImage,
			maxCapacity: e.capacity,
			registeredCount: e.registeredUsers.length,
		}));

		res.status(200).json(mapped);
	} catch (error) {
		console.error('Error getting registered events:', error.message);
		res.status(500).json({ message: 'Server error' });
	}
};

// GET /api/events/:id - Get single event details
export const getEventById = async (req, res) => {
	try {
		const { id } = req.params;
		const event = await Event.findById(id).lean();

		if (!event) {
			return res.status(404).json({ message: 'Event not found' });
		}

		const creatorUser = await User.findOne({ userId: event.creatorId }).lean();
		const creatorAvatar = creatorUser ? creatorUser.profileImage : null;

		res.status(200).json({
			...event,
			id: event._id,
			name: event.title,
			bannerImage: event.bannerImage,
			maxCapacity: event.capacity,
			registeredCount: event.registeredUsers.length,
			creator: {
				avatar: creatorAvatar,
				name: event.creatorName,
			}
		});
	} catch (error) {
		console.error('Error getting event details:', error.message);
		res.status(500).json({ message: 'Server error' });
	}
};

// POST /api/events - Create event (Alumni only)
export const createEvent = async (req, res) => {
	try {
		const user = req.user;
		if (user.role !== 'alumni') {
			return res.status(403).json({ message: 'Only Alumni can create events' });
		}

		if (req.isSuspended) {
			return res.status(403).json({ message: 'Suspended accounts cannot create events' });
		}

		const { title, about, description, date, time, mode, location, capacity, maxCapacity, agenda, hosts, speakers, bannerImage } = req.body;

		if (!title || !date || !time) {
			return res.status(400).json({ message: 'Title, date, and time are required' });
		}

		const event = await Event.create({
			creatorId: user.userId,
			creatorName: user.name,
			title,
			about: about || description || '',
			date,
			time,
			mode: mode || 'Offline',
			location: mode === 'Online' ? 'Online' : location || '',
			capacity: maxCapacity || capacity || 100,
			bannerImage: bannerImage || 'https://images.unsplash.com/photo-1591453089816-0fbb971b454c?w=600&h=300&fit=crop',
			hosts: hosts || [{ id: user.userId, name: user.name, role: user.designation || 'Alumni Member' }],
			speakers: speakers || [],
			agenda: agenda || [],
			status: 'pending', // Awaiting Admin Approval
			isPosted: false,
			isLive: false,
		});

		// Create admin notification in DB
		const adminNotif = await AdminNotification.create({
			type: 'eventApproval',
			sender: {
				id: user.userId,
				name: user.name,
				avatar: user.profileImage || null,
				role: user.role,
			},
			reason: 'New event submission requiring approval',
			preview: `Event request: "${title}"`,
			eventData: {
				id: event._id.toString(),
				title: event.title,
				creatorName: event.creatorName,
				creatorId: event.creatorId,
				date: event.date,
				time: event.time,
				bannerImage: event.bannerImage,
				about: event.about,
				mode: event.mode,
				meetingLink: event.meetingLink || '',
				location: event.location || '',
				capacity: event.capacity,
			}
		});

		// Trigger real-time report for admin dashboard
		const io = req.app.get('socketio');
		if (io) {
			io.emit('admin_notification', {
				...adminNotif.toObject(),
				id: adminNotif._id.toString(),
			});
		}

		res.status(201).json({ success: true, event });
	} catch (error) {
		console.error('Error creating event:', error.message);
		res.status(500).json({ message: 'Server error' });
	}
};

// PATCH /api/events/:id - Update event details
export const updateEvent = async (req, res) => {
	try {
		const { id } = req.params;
		const myId = req.userId;

		if (req.isSuspended) {
			return res.status(403).json({ message: 'Suspended accounts cannot edit events' });
		}

		const event = await Event.findById(id);
		if (!event) return res.status(404).json({ message: 'Event not found' });

		if (event.creatorId !== myId) {
			return res.status(403).json({ message: 'Unauthorized event edit' });
		}

		const updates = req.body;
		delete updates.creatorId;
		delete updates.status; // Cannot self-approve

		if (updates.description !== undefined) {
			updates.about = updates.description;
			delete updates.description;
		}

		if (updates.maxCapacity !== undefined) {
			updates.capacity = updates.maxCapacity;
			delete updates.maxCapacity;
		}

		const wasRejected = event.status === 'rejected';

		Object.assign(event, updates);

		if (wasRejected) {
			event.status = 'pending';
			event.rejectionReason = '';

			const user = req.user;
			const adminNotif = await AdminNotification.create({
				type: 'eventApproval',
				sender: {
					id: user.userId,
					name: user.name,
					avatar: user.profileImage || null,
					role: user.role,
				},
				reason: 'Re-submitted event requiring approval',
				preview: `Event request: "${event.title}"`,
				eventData: {
					id: event._id.toString(),
					title: event.title,
					creatorName: event.creatorName,
					creatorId: event.creatorId,
					date: event.date,
					time: event.time,
					bannerImage: event.bannerImage,
					about: event.about,
					mode: event.mode,
					meetingLink: event.meetingLink || '',
					location: event.location || '',
					capacity: event.capacity,
				}
			});

			const io = req.app.get('socketio');
			if (io) {
				io.emit('admin_notification', {
					...adminNotif.toObject(),
					id: adminNotif._id.toString(),
				});
			}
		}

		await event.save();

		res.status(200).json({ success: true, event });
	} catch (error) {
		console.error('Error updating event:', error.message);
		res.status(500).json({ message: 'Server error' });
	}
};

// DELETE /api/events/:id - Delete event
export const deleteEvent = async (req, res) => {
	try {
		const { id } = req.params;
		const user = req.user;

		const event = await Event.findById(id);
		if (!event) return res.status(404).json({ message: 'Event not found' });

		// Creator or Admin can delete
		if (event.creatorId !== user.userId && user.role !== 'admin') {
			return res.status(403).json({ message: 'Unauthorized event delete' });
		}

		await Event.findByIdAndDelete(id);
		res.status(200).json({ success: true, message: 'Event deleted successfully' });
	} catch (error) {
		console.error('Error deleting event:', error.message);
		res.status(500).json({ message: 'Server error' });
	}
};

// PATCH /api/events/:id/post - Post event manually (Creator only)
export const postEvent = async (req, res) => {
	try {
		const { id } = req.params;
		const myId = req.userId;
		const { meetingLink } = req.body;

		if (req.isSuspended) {
			return res.status(403).json({ message: 'Suspended accounts cannot post events' });
		}

		const event = await Event.findById(id);
		if (!event) return res.status(404).json({ message: 'Event not found' });

		if (event.creatorId !== myId) {
			return res.status(403).json({ message: 'Unauthorized action' });
		}

		if (event.status !== 'approved') {
			return res.status(400).json({ message: 'Only approved events can be posted.' });
		}

		if (event.mode === 'Online') {
			const finalLink = meetingLink || event.meetingLink;
			if (!finalLink || !finalLink.trim().startsWith('http')) {
				return res.status(400).json({ message: 'A valid Meeting Link URL must be provided.' });
			}
			event.meetingLink = finalLink.trim();
		}

		event.isPosted = true;
		await event.save();

		// Notify connections/all users about the new event
		const io = req.app.get('socketio');
		if (io) {
			io.emit('new_event_posted', { eventId: event._id, title: event.title });
		}

		res.status(200).json({ success: true, event });
	} catch (error) {
		console.error('Error posting event:', error.message);
		res.status(500).json({ message: 'Server error' });
	}
};

// PATCH /api/events/:id/go-live - Go Live (Creator only)
export const goLiveEvent = async (req, res) => {
	try {
		const { id } = req.params;
		const myId = req.userId;
		const { meetingLink } = req.body;

		if (req.isSuspended) {
			return res.status(403).json({ message: 'Suspended accounts cannot go live' });
		}

		const event = await Event.findById(id);
		if (!event) return res.status(404).json({ message: 'Event not found' });

		if (event.creatorId !== myId) {
			return res.status(403).json({ message: 'Unauthorized action' });
		}

		if (!event.isPosted) {
			return res.status(400).json({ message: 'Please post the event first before going live.' });
		}

		event.isLive = true;
		event.liveAt = new Date();
		if (event.mode === 'Online' && meetingLink) {
			event.meetingLink = meetingLink;
		}
		await event.save();

		// Emit socket live event broadcast
		const io = req.app.get('socketio');
		emitEventLive(io, event);

		// Send live notifications to all registered users
		await Promise.all(
			event.registeredUsers.map(async (uId) => {
				const notif = await Notification.create({
					userId: uId,
					senderId: myId,
					type: 'eventReminder',
					title: 'Event is Live!',
					message: `"${event.title}" is now LIVE! Click here to join.`,
					relatedId: event._id.toString(),
				});

				sendRealtimeNotification(io, uId, {
					...notif.toObject(),
					sender: { id: myId, name: event.creatorName }
				});
			})
		);

		res.status(200).json({ success: true, event });
	} catch (error) {
		console.error('Error going live with event:', error.message);
		res.status(500).json({ message: 'Server error' });
	}
};

// POST /api/events/:id/register - Register for event
export const registerForEvent = async (req, res) => {
	try {
		const { id } = req.params;
		const myId = req.userId;
		const user = req.user;

		if (req.isSuspended) {
			return res.status(403).json({ message: 'Suspended accounts cannot register for events' });
		}

		const event = await Event.findById(id);
		if (!event) return res.status(404).json({ message: 'Event not found' });

		if (!event.isPosted) {
			return res.status(400).json({ message: 'Event is not open for registration.' });
		}

		// Check capacity limit
		if (event.registeredUsers.length >= event.capacity) {
			return res.status(400).json({ message: 'Event capacity is full' });
		}

		// Check 24-hour registration deadline
		const eventStart = getEventStartDateTime(event.date, event.time);
		const timeDiff = eventStart - Date.now();
		if (timeDiff < 24 * 60 * 60 * 1000) {
			return res.status(400).json({ message: 'Registration closes 24 hours prior to the event start.' });
		}

		// Register
		if (event.registeredUsers.includes(myId)) {
			return res.status(200).json({ success: true, message: 'Already registered', event });
		}

		event.registeredUsers.push(myId);
		await event.save();

		// Send success notification to user
		const io = req.app.get('socketio');
		const notif = await Notification.create({
			userId: myId,
			senderId: 'system',
			type: 'eventReminder',
			title: 'Registration Confirmed',
			message: `You registered for "${event.title}". See you there!`,
			relatedId: event._id.toString(),
		});

		sendRealtimeNotification(io, myId, notif);

		res.status(200).json({ success: true, event });
	} catch (error) {
		console.error('Error registering for event:', error.message);
		res.status(500).json({ message: 'Server error' });
	}
};
