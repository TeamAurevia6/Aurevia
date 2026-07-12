import express from 'express';
import auth from '../middlewares/auth.js';
import {
	getNotifications,
	getUnreadCount,
	markAllRead,
	clearAll,
	markRead,
} from '../controllers/notificationController.js';

const router = express.Router();

router.get('/', auth, getNotifications);
router.get('/unread-count', auth, getUnreadCount);
router.patch('/mark-all-read', auth, markAllRead);
router.patch('/clear-all', auth, clearAll);
router.patch('/:id/read', auth, markRead);

export default router;
