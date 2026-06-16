import express from 'express';
import auth from '../middleware/auth.js';
import {
	registerAdmin,
	loginAdmin,
	getStats,
	getActiveUsers,
} from '../controllers/adminController.js';

const router = express.Router();

// POST /api/admin/register - Register a new admin
router.post('/register', registerAdmin);

// POST /api/admin/login - Login admin
router.post('/login', loginAdmin);

// GET /api/admin/stats - Get accepted users growth stats
router.get('/stats', auth, getStats);

// GET /api/admin/active-users - Get paginated active users
router.get('/active-users', auth, getActiveUsers);

export default router;
