import express from 'express';
import auth from '../middlewares/auth.js';
import {
	registerAdmin,
	loginAdmin,
	getStats,
	getActiveUsers,
} from '../controllers/adminController.js';

const router = express.Router();

// Auth Endpoints
router.post('/register', registerAdmin);
router.post('/login', loginAdmin);

// Dashboard Overview Endpoints
router.get('/stats', auth, getStats);
router.get('/active-users', auth, getActiveUsers);

export default router;
