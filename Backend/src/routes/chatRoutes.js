import express from 'express';
import auth from '../middlewares/auth.js';
import {
	getMessages,
	sendMessage,
	markSeen,
	readAll,
	getConversations,
	getUnreadCount,
	muteNotifications,
	searchUsers,
} from '../controllers/chatController.js';

const router = express.Router();

router.get('/search', auth, searchUsers);
router.patch('/read-all', auth, readAll);
router.patch('/mute', auth, muteNotifications);
router.get('/conversations', auth, getConversations);
router.get('/unread-count', auth, getUnreadCount);
router.post('/message', auth, sendMessage);
router.get('/:userId/messages', auth, getMessages);
router.patch('/:userId/mark-seen', auth, markSeen);

export default router;
