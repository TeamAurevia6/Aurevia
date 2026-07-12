import express from 'express';
import auth from '../middlewares/auth.js';
import { getHelpdeskQuestions } from '../controllers/helpdeskController.js';

const router = express.Router();

router.get('/questions', auth, getHelpdeskQuestions);

export default router;
