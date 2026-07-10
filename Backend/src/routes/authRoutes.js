import express from 'express';
import { loginUser, logoutUser } from '../controllers/authController.js';
import auth from '../middlewares/auth.js';

const router = express.Router();

router.post('/login', loginUser);
router.post('/logout', auth, logoutUser);

export default router;
