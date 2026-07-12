import express from 'express';
import auth from '../middlewares/auth.js';
import { sendSyncRequest, respondSyncRequest, getSyncedUsers } from '../controllers/syncController.js';

const router = express.Router();

router.post('/request', auth, sendSyncRequest);
router.post('/respond', auth, respondSyncRequest);
router.patch('/respond', auth, respondSyncRequest);
router.get('/synced', auth, getSyncedUsers);

export default router;
