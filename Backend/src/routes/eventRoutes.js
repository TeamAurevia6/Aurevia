import express from 'express';
import auth from '../middlewares/auth.js';
import {
	getEvents,
	getUpcomingEvents,
	getMyEvents,
	getRegisteredEvents,
	getEventById,
	createEvent,
	updateEvent,
	deleteEvent,
	postEvent,
	goLiveEvent,
	registerForEvent,
} from '../controllers/eventController.js';

const router = express.Router();

router.get('/', auth, getEvents);
router.post('/', auth, createEvent);
router.get('/upcoming', auth, getUpcomingEvents);
router.get('/my', auth, getMyEvents);
router.get('/registered', auth, getRegisteredEvents);

router.get('/:id', auth, getEventById);
router.patch('/:id', auth, updateEvent);
router.delete('/:id', auth, deleteEvent);
router.patch('/:id/post', auth, postEvent);
router.patch('/:id/go-live', auth, goLiveEvent);
router.post('/:id/register', auth, registerForEvent);

export default router;
