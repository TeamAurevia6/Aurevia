import express from 'express';
import auth from '../middlewares/auth.js';
import {
	getCommentsByPost,
	createComment,
	createReply,
	likeComment,
	pinComment,
	editComment,
	deleteComment,
	reportComment,
} from '../controllers/commentController.js';

const router = express.Router();

router.get('/:postId', auth, getCommentsByPost);
router.post('/create', auth, createComment);
router.post('/:commentId/reply', auth, createReply);
router.post('/:commentId/like', auth, likeComment);
router.patch('/:commentId/pin', auth, pinComment);
router.patch('/:commentId', auth, editComment);
router.delete('/:commentId', auth, deleteComment);
router.post('/:commentId/report', auth, reportComment);

export default router;
