import Post from '../models/Post.js';
import Comment from '../models/Comment.js';
import User from '../models/User.js';
import SavedPost from '../models/SavedPost.js';
import Report from '../models/Report.js';
import AdminNotification from '../models/AdminNotification.js';
import SyncRequest from '../models/SyncRequest.js';
import Notification from '../models/Notification.js';
import { emitPostLike, emitPostUpdate } from '../socket/post.socket.js';
import { sendRealtimeNotification } from '../socket/notification.socket.js';

// GET /api/posts - Get general feed or profile specific posts
export const getPosts = async (req, res) => {
	try {
		const myId = req.userId;
		const { profileId } = req.query; // If defined, filter for specific profile

		// Find connection user IDs
		const connections = await SyncRequest.find({
			$or: [{ senderId: myId }, { receiverId: myId }],
			status: 'accepted',
		}).lean();
		const connectedUserIds = connections.map(c => c.senderId === myId ? c.receiverId : c.senderId);

		const myRecord = await User.findOne({ userId: myId }).lean();
		const blockedUsers = myRecord?.blockedUsers || [];
		const usersWhoBlockedMe = await User.find({ blockedUsers: myId }).distinct('userId');
		const allExcludedUserIds = [...new Set([...blockedUsers, ...usersWhoBlockedMe])];

		// Base query filter
		const filter = {
			userId: { $nin: allExcludedUserIds },
			$or: [
				{ visibility: 'public' },
				{ userId: myId }, // My own posts
				{ userId: { $in: connectedUserIds }, visibility: 'private' } // Private posts from synced users
			]
		};

		// Filter out scheduled posts where date is in future, unless author is me
		const now = new Date();
		filter.$and = [
			{
				$or: [
					{ isScheduled: false },
					{ isScheduled: true, scheduledAt: { $lte: now } },
					{ userId: myId } // Always allow myself to see my scheduled posts
				]
			}
		];

		if (profileId) {
			// Profile post feeds
			filter.userId = profileId;
		}

		// Retrieve posts
		const postsList = await Post.find(filter)
			.sort({ createdAt: -1 })
			.lean();

		// OPTIMIZATION: Batch fetch authors, tagged users, saved posts, and comments to resolve N+1 queries.
		const postIds = postsList.map(p => p._id);
		
		// 1. Batch fetch all potential authors and tagged users
		const authorUserIds = postsList.map(p => p.userId);
		const taggedUserIds = postsList.flatMap(p => p.taggedUsers || []);
		const allUserIds = [...new Set([...authorUserIds, ...taggedUserIds])];
		const users = await User.find({ userId: { $in: allUserIds } }).lean();
		const usersMap = new Map(users.map(u => [u.userId, u]));

		// 2. Batch fetch saved posts status
		const savedPostsList = await SavedPost.find({ userId: myId, postId: { $in: postIds } }).lean();
		const savedPostIdsSet = new Set(savedPostsList.map(sp => sp.postId.toString()));

		// 3. Batch fetch comments
		const commentsList = await Comment.find({ postId: { $in: postIds } }).lean();
		const commentsMap = new Map();
		commentsList.forEach(c => {
			const pid = c.postId.toString();
			if (!commentsMap.has(pid)) {
				commentsMap.set(pid, []);
			}
			commentsMap.get(pid).push(c);
		});

		// Populate author information manually using pre-fetched batch data
		const populatedPosts = postsList.map((post) => {
			const author = usersMap.get(post.userId);
			if (!author || (req.userRole !== 'admin' && (author.status === 'deleted' || author.status === 'banned'))) {
				return null; // Skip deleted user posts unless requested by admin
			}
			
			const isLiked = post.likes.includes(myId);
			const isSaved = savedPostIdsSet.has(post._id.toString());

			const taggedPopulated = (post.taggedUsers || []).map((tId) => {
				const u = usersMap.get(tId);
				return u ? { id: u.userId, name: u.name } : null;
			});

			const postComments = commentsMap.get(post._id.toString()) || [];
			const commentsCount = postComments.reduce((acc, c) => acc + 1 + (c.replies ? c.replies.length : 0), 0);

			return {
				id: post._id,
				_id: post._id,
				authorId: post.userId,
				userId: post.userId,
				content: post.content,
				image: post.image,
				images: post.images || [],
				video: post.video,
				likes: post.likes.length,
				likesList: post.likes,
				comments: commentsCount,
				visibility: post.visibility,
				isPinned: post.isPinned,
				isScheduled: post.isScheduled,
				scheduledAt: post.scheduledAt,
				createdAt: post.createdAt,
				isLiked,
				isSaved,
				taggedUsers: taggedPopulated.filter(Boolean),
				user: {
					_id: author.userId,
					id: author.userId,
					name: author.name,
					fullName: author.name,
					bio: author.bio || author.designation,
					designation: author.designation || 'Aurevia Member',
					avatar: author.profileImage || null,
					isConnected: author.connections.includes(myId),
				}
			};
		});

		const finalPosts = populatedPosts.filter(Boolean);

		// Sort: pins first, then date
		finalPosts.sort((a, b) => {
			if (a.isPinned && !b.isPinned) return -1;
			if (!a.isPinned && b.isPinned) return 1;
			return new Date(b.createdAt) - new Date(a.createdAt);
		});

		res.status(200).json(finalPosts);
	} catch (error) {
		console.error('Error fetching posts:', error.message);
		res.status(500).json({ message: 'Server error' });
	}
};

// GET /api/posts/saved - Get bookmarked posts
export const getSavedPosts = async (req, res) => {
	try {
		const myId = req.userId;
		const { profileId } = req.query;
		const targetUserId = (req.userRole === 'admin' && profileId) ? profileId : myId;
		const bookmarks = await SavedPost.find({ userId: targetUserId }).lean();
		const postIds = bookmarks.map(b => b.postId);

		const postsList = await Post.find({ _id: { $in: postIds } }).lean();

		const myRecord = await User.findOne({ userId: myId }).lean();
		const blockedUsers = myRecord?.blockedUsers || [];
		const usersWhoBlockedMe = await User.find({ blockedUsers: myId }).distinct('userId');
		const allExcludedUserIds = [...new Set([...blockedUsers, ...usersWhoBlockedMe])];

		// OPTIMIZATION: Batch fetch authors, tagged users, and comments to resolve N+1 queries.
		const authorUserIds = postsList.map(p => p.userId);
		const taggedUserIds = postsList.flatMap(p => p.taggedUsers || []);
		const allUserIds = [...new Set([...authorUserIds, ...taggedUserIds])];
		const users = await User.find({ userId: { $in: allUserIds } }).lean();
		const usersMap = new Map(users.map(u => [u.userId, u]));

		// Batch fetch comments
		const commentsList = await Comment.find({ postId: { $in: postIds } }).lean();
		const commentsMap = new Map();
		commentsList.forEach(c => {
			const pid = c.postId.toString();
			if (!commentsMap.has(pid)) {
				commentsMap.set(pid, []);
			}
			commentsMap.get(pid).push(c);
		});

		const populatedPosts = postsList.map((post) => {
			const author = usersMap.get(post.userId);
			if (!author) return null;
			if (req.userRole !== 'admin') {
				if (author.status === 'deleted' || author.status === 'banned' || allExcludedUserIds.includes(post.userId)) return null;
			}

			const isLiked = post.likes.includes(myId);

			const taggedPopulated = (post.taggedUsers || []).map((tId) => {
				const u = usersMap.get(tId);
				return u ? { id: u.userId, name: u.name } : null;
			});

			const postComments = commentsMap.get(post._id.toString()) || [];
			const commentsCount = postComments.reduce((acc, c) => acc + 1 + (c.replies ? c.replies.length : 0), 0);

			return {
				id: post._id,
				_id: post._id,
				authorId: post.userId,
				userId: post.userId,
				content: post.content,
				image: post.image,
				images: post.images || [],
				video: post.video,
				likes: post.likes.length,
				likesList: post.likes,
				comments: commentsCount,
				visibility: post.visibility,
				isPinned: post.isPinned,
				createdAt: post.createdAt,
				isLiked,
				isSaved: true,
				taggedUsers: taggedPopulated.filter(Boolean),
				user: {
					_id: author.userId,
					id: author.userId,
					name: author.name,
					fullName: author.name,
					bio: author.bio || author.designation,
					designation: author.designation,
					avatar: author.profileImage || null,
					isConnected: author.connections.includes(myId),
				},
			};
		});

		res.status(200).json(populatedPosts.filter(Boolean));
	} catch (error) {
		console.error('Error fetching saved posts:', error.message);
		res.status(500).json({ message: 'Server error' });
	}
};

// GET /api/posts/:id - Get single post
export const getPostById = async (req, res) => {
	try {
		const { id } = req.params;
		const myId = req.userId;

		const post = await Post.findById(id).lean();
		if (!post) {
			return res.status(404).json({ message: 'Post not found' });
		}

		const author = await User.findOne({ userId: post.userId }).lean();
		if (!author) {
			return res.status(404).json({ message: 'Author account not found' });
		}

		if (req.userRole !== 'admin') {
			if (author.status === 'deleted' || author.status === 'banned') {
				return res.status(404).json({ message: 'Author account inactive' });
			}

			const myRecord = await User.findOne({ userId: myId }).lean();
			const blockedUsers = myRecord?.blockedUsers || [];
			if (blockedUsers.includes(post.userId) || author.blockedUsers?.includes(myId)) {
				return res.status(404).json({ message: 'Post not found' });
			}
		}

		const isLiked = post.likes.includes(myId);
		const isSaved = await SavedPost.exists({ userId: myId, postId: post._id });

		const taggedPopulated = await Promise.all(
			(post.taggedUsers || []).map(async (tId) => {
				const u = await User.findOne({ userId: tId }).lean();
				return u ? { id: u.userId, name: u.name } : null;
			})
		);

		const commentsList = await Comment.find({ postId: post._id }).lean();
		const commentsCount = commentsList.reduce((acc, c) => acc + 1 + (c.replies ? c.replies.length : 0), 0);

		res.status(200).json({
			id: post._id,
			_id: post._id,
			authorId: post.userId,
			userId: post.userId,
			content: post.content,
			image: post.image,
			images: post.images || [],
			video: post.video,
			likes: post.likes.length,
			likesList: post.likes,
			comments: commentsCount,
			visibility: post.visibility,
			isPinned: post.isPinned,
			createdAt: post.createdAt,
			isLiked,
			isSaved: !!isSaved,
			taggedUsers: taggedPopulated.filter(Boolean),
			user: {
				_id: author.userId,
				id: author.userId,
				name: author.name,
				fullName: author.name,
				bio: author.bio || author.designation,
				designation: author.designation,
				avatar: author.profileImage || null,
				isConnected: author.connections.includes(myId),
			}
		});
	} catch (error) {
		console.error('Error fetching post:', error.message);
		res.status(500).json({ message: 'Server error' });
	}
};

// POST /api/posts - Create post
export const createPost = async (req, res) => {
	try {
		const user = req.user;
		if (req.isSuspended) {
			return res.status(403).json({ message: 'Suspended accounts cannot create posts (Spectator Mode)' });
		}

		const { content, image, images, video, visibility, taggedUsers, isScheduled, scheduledAt } = req.body;

		// Maximum 1 active scheduled post requirement
		if (isScheduled === true) {
			const activeScheduledCount = await Post.countDocuments({
				userId: user.userId,
				isScheduled: true,
				scheduledAt: { $gt: new Date() }
			});
			if (activeScheduledCount >= 1) {
				return res.status(400).json({ message: 'Maximum 1 active scheduled post is allowed.' });
			}
		}

		const post = await Post.create({
			userId: user.userId,
			content: content || '',
			image: image || null,
			images: Array.isArray(images) ? images : [],
			video: video || null,
			visibility: visibility || 'public',
			taggedUsers: Array.isArray(taggedUsers) ? taggedUsers : [],
			isScheduled: isScheduled || false,
			scheduledAt: isScheduled ? new Date(scheduledAt) : null,
		});

		// Trigger notifications for tagged users instantly if not scheduled
		if (!isScheduled && Array.isArray(taggedUsers) && taggedUsers.length > 0) {
			const io = req.app.get('socketio');
			await Promise.all(
				taggedUsers.map(async (tId) => {
					const notif = await Notification.create({
						userId: tId,
						senderId: user.userId,
						type: 'tagged',
						title: 'You were tagged in a post',
						message: `${user.name} tagged you in a post: "${(content || '').substring(0, 30)}..."`,
						relatedId: post._id.toString(),
					});

					// Emit realtime notification
					sendRealtimeNotification(io, tId, {
						...notif.toObject(),
						sender: {
							id: user.userId,
							name: user.name,
							avatar: user.profileImage,
							designation: user.designation,
						}
					});
				})
			);
		}

		res.status(201).json(post);
	} catch (error) {
		console.error('Error creating post:', error.message);
		res.status(500).json({ message: 'Server error' });
	}
};

// PATCH /api/posts/:id - Edit post
export const editPost = async (req, res) => {
	try {
		const user = req.user;
		const { id } = req.params;
		const { content, visibility, image, video } = req.body;

		if (req.isSuspended) {
			return res.status(403).json({ message: 'Suspended accounts cannot edit posts' });
		}

		const post = await Post.findById(id);
		if (!post) {
			return res.status(404).json({ message: 'Post not found' });
		}

		if (post.userId !== user.userId) {
			return res.status(403).json({ message: 'Unauthorized action' });
		}

		if (content !== undefined) post.content = content;
		if (visibility !== undefined) post.visibility = visibility;
		if (image !== undefined) post.image = image;
		if (video !== undefined) post.video = video;
		if (req.body.isScheduled !== undefined) post.isScheduled = req.body.isScheduled;
		if (req.body.scheduledAt !== undefined) post.scheduledAt = req.body.scheduledAt;

		await post.save();

		const io = req.app.get('socketio');
		emitPostUpdate(io, post._id, post);

		res.status(200).json(post);
	} catch (error) {
		console.error('Error editing post:', error.message);
		res.status(500).json({ message: 'Server error' });
	}
};

// DELETE /api/posts/:id - Delete post
export const deletePost = async (req, res) => {
	try {
		const user = req.user;
		const { id } = req.params;

		const post = await Post.findById(id);
		if (!post) {
			return res.status(404).json({ message: 'Post not found' });
		}

		// Admins can also delete posts during moderation
		if (post.userId !== user.userId && user.role !== 'admin') {
			return res.status(403).json({ message: 'Unauthorized action' });
		}

		await Post.findByIdAndDelete(id);
		// Clean up related bookmarks
		await SavedPost.deleteMany({ postId: id });

		res.status(200).json({ success: true, message: 'Post deleted successfully' });
	} catch (error) {
		console.error('Error deleting post:', error.message);
		res.status(500).json({ message: 'Server error' });
	}
};

// POST /api/posts/save - Bookmark post
export const savePost = async (req, res) => {
	try {
		const myId = req.userId;
		const { postId } = req.body;

		if (!postId) {
			return res.status(400).json({ message: 'postId is required' });
		}

		await SavedPost.findOneAndUpdate(
			{ userId: myId, postId: postId.toString() },
			{ userId: myId, postId: postId.toString() },
			{ upsert: true, new: true }
		);

		res.status(200).json({ success: true, message: 'Post bookmarked successfully' });
	} catch (error) {
		console.error('Error bookmarking post:', error.message);
		res.status(500).json({ message: 'Server error' });
	}
};

// DELETE /api/posts/unsave/:id - Unsave post
export const unsavePost = async (req, res) => {
	try {
		const myId = req.userId;
		const { id } = req.params;

		await SavedPost.deleteOne({ userId: myId, postId: id.toString() });
		res.status(200).json({ success: true, message: 'Bookmark removed successfully' });
	} catch (error) {
		console.error('Error removing bookmark:', error.message);
		res.status(500).json({ message: 'Server error' });
	}
};

// POST /api/posts/:id/like - Like post
export const likePost = async (req, res) => {
	try {
		const myId = req.userId;
		const user = req.user;
		const { id } = req.params;

		const post = await Post.findById(id);
		if (!post) {
			return res.status(404).json({ message: 'Post not found' });
		}

		if (req.isSuspended) {
			return res.status(403).json({ message: 'Suspended accounts cannot perform social interactions' });
		}

		const index = post.likes.indexOf(myId);
		let actionType = 'like';
		if (index !== -1) {
			// Unlike
			post.likes.splice(index, 1);
			actionType = 'unlike';
		} else {
			// Like
			post.likes.push(myId);
		}

		await post.save();

		// Realtime emit to all sockets
		const io = req.app.get('socketio');
		emitPostLike(io, post._id, post.likes.length, post.likes);

		// Dispatch notification to post owner if it's a new like and not self-like
		if (actionType === 'like' && post.userId !== myId) {
			const notif = await Notification.create({
				userId: post.userId,
				senderId: myId,
				type: 'postLike',
				title: 'Post Liked',
				message: `${user.name} liked your post.`,
				relatedId: post._id.toString(),
			});

			sendRealtimeNotification(io, post.userId, {
				...notif.toObject(),
				sender: {
					id: user.userId,
					name: user.name,
					avatar: user.profileImage,
				}
			});
		}

		res.status(200).json({ success: true, likesCount: post.likes.length, isLiked: actionType === 'like' });
	} catch (error) {
		console.error('Error liking post:', error.message);
		res.status(500).json({ message: 'Server error' });
	}
};

// PATCH /api/posts/:id/pin - Pin post
export const pinPost = async (req, res) => {
	try {
		const user = req.user;
		const { id } = req.params;

		if (req.isSuspended) {
			return res.status(403).json({ message: 'Suspended accounts cannot pin posts' });
		}

		const post = await Post.findById(id);
		if (!post) {
			return res.status(404).json({ message: 'Post not found' });
		}

		if (post.userId !== user.userId) {
			return res.status(403).json({ message: 'Unauthorized action' });
		}

		const nextState = !post.isPinned;

		if (nextState === true) {
			// Unpin any other pinned post for this user (only 1 pinned post allowed at a time)
			await Post.updateMany({ userId: user.userId, isPinned: true }, { $set: { isPinned: false } });
		}

		post.isPinned = nextState;
		await post.save();

		res.status(200).json(post);
	} catch (error) {
		console.error('Error pinning post:', error.message);
		res.status(500).json({ message: 'Server error' });
	}
};

// POST /api/posts/:id/report - Report post
export const reportPost = async (req, res) => {
	try {
		const reporterId = req.userId;
		const { id } = req.params;
		const { reason } = req.body;

		if (!reason) {
			return res.status(400).json({ message: 'Reason is required' });
		}

		const report = await Report.create({
			reporterId,
			targetType: 'post',
			targetId: id,
			reason,
			status: 'pending',
		});

		// Fetch details to build the admin notification
		const post = await Post.findById(id);
		const targetUserDoc = post ? await User.findOne({ userId: post.userId }) : null;
		const reporter = await User.findOne({ userId: reporterId });

		const adminNotif = await AdminNotification.create({
			type: 'postReport',
			sender: {
				id: reporterId,
				name: reporter?.name || 'User',
				avatar: reporter?.profileImage || null,
				role: reporter?.role || 'student',
			},
			targetUser: targetUserDoc ? {
				id: targetUserDoc.userId,
				name: targetUserDoc.name,
				avatar: targetUserDoc.profileImage || null,
				role: targetUserDoc.role,
			} : null,
			targetPost: {
				id: id,
				content: post?.content || '',
				images: post?.images || [],
				commentsCount: post?.commentsCount || 0,
				createdAt: post?.createdAt,
				user: {
					name: targetUserDoc?.name || 'Author',
				}
			},
			reason,
			preview: `Reported post: "${reason}"`,
		});

		// Notify admins about the reported post (realtime socket)
		const io = req.app.get('socketio');
		if (io) {
			io.emit('admin_notification', {
				...adminNotif.toObject(),
				id: adminNotif._id.toString(),
			});
		}

		res.status(201).json({ success: true, report });
	} catch (error) {
		console.error('Error reporting post:', error.message);
		res.status(500).json({ message: 'Server error' });
	}
};
