import express from 'express';
import auth from '../middleware/auth.js';
import { getUserMe, acceptTerms } from '../controllers/userController.js';

const router = express.Router();

// GET /api/users/me - Get current user profile status
router.get('/me', auth, getUserMe);

// PATCH /api/users/accept-terms - Set T&C acceptance status
router.patch('/accept-terms', auth, acceptTerms);

export default router;
