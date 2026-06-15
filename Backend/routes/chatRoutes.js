import express from 'express';

import auth from '../middleware/auth.js';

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

// Search users (optional endpoint)
router.get('/search', auth, searchUsers);

// Mark all conversations as read
router.patch('/read-all', auth, readAll);

// Mute notifications toggle
router.patch('/mute', auth, muteNotifications);

// Get all conversation summaries (latest message + unread count)
router.get('/conversations', auth, getConversations);

// Get total unread count across all chats
router.get('/unread-count', auth, getUnreadCount);

// Send a new message
router.post('/message', auth, sendMessage);

// Get conversation history with a specific user
router.get('/:userId/messages', auth, getMessages);

// Mark messages from a specific user as seen
router.patch('/:userId/mark-seen', auth, markSeen);

export default router;
