import express from 'express';
import auth from '../middlewares/auth.js';
import {
	getPosts,
	getSavedPosts,
	getPostById,
	createPost,
	editPost,
	deletePost,
	savePost,
	unsavePost,
	likePost,
	pinPost,
	reportPost,
} from '../controllers/postController.js';

const router = express.Router();

// General feed list & saved bookmarks
router.get('/', auth, getPosts);
router.post('/', auth, createPost);
router.get('/saved', auth, getSavedPosts);
router.post('/save', auth, savePost);
router.delete('/unsave/:id', auth, unsavePost);

// Single post operations
router.get('/:id', auth, getPostById);
router.patch('/:id', auth, editPost);
router.delete('/:id', auth, deletePost);
router.post('/:id/like', auth, likePost);
router.patch('/:id/pin', auth, pinPost);
router.post('/:id/report', auth, reportPost);

export default router;
