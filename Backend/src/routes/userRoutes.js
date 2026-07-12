import express from 'express';
import auth from '../middlewares/auth.js';
import {
	getUserMe,
	acceptTerms,
	getUserProfile,
	updateProfileSection,
	updateProfileBasic,
	getSuggestions,
	reportUser,
	getUserConnections,
	searchUsers,
	getBlockedUsers,
} from '../controllers/userController.js';

const router = express.Router();

// Self check endpoints
router.get('/me', auth, getUserMe);
router.patch('/accept-terms', auth, acceptTerms);
router.patch('/users/accept-terms', auth, acceptTerms);

// Profile detail endpoints
router.get('/profile/:id', auth, getUserProfile);
router.patch('/profile/update', auth, updateProfileSection);
router.patch('/profile/:id', auth, updateProfileBasic);

// User suggestions endpoints
router.get('/users/suggestions', auth, getSuggestions);
router.get('/suggestions/alumni', auth, getSuggestions); // map aliases for frontend consistency
router.get('/suggestions/profiles', auth, getSuggestions);
router.get('/users/search', auth, searchUsers);
router.get('/users/blocked', auth, getBlockedUsers);

// Profile reports & connections links
router.post('/users/:id/report', auth, reportUser);
router.get('/users/connections/:id', auth, getUserConnections);

export default router;
