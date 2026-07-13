import Comment from '../models/Comment.js';
import Post from '../models/Post.js';
import User from '../models/User.js';
import Report from '../models/Report.js';
import AdminNotification from '../models/AdminNotification.js';
import Notification from '../models/Notification.js';
import { emitCommentCreate } from '../socket/post.socket.js';
import { sendRealtimeNotification } from '../socket/notification.socket.js';

// GET /api/comments/:postId - Get comments for a post
export const getCommentsByPost = async (req, res) => {
	try {
		const { postId } = req.params;
		const myId = req.userId;

		const myRecord = await User.findOne({ userId: myId }).lean();
		const blockedUsers = myRecord?.blockedUsers || [];
		const usersWhoBlockedMe = await User.find({ blockedUsers: myId }).distinct('userId');
		const allExcludedUserIds = [...new Set([...blockedUsers, ...usersWhoBlockedMe])];

		const commentsList = await Comment.find({ postId })
			.sort({ isPinned: -1, createdAt: 1 })
			.lean();

		if (commentsList.length === 0) {
			return res.status(200).json([]);
		}

		// Gather all unique commentator/replier userIds
		const userIds = new Set();
		commentsList.forEach(comment => {
			if (comment.userId) userIds.add(comment.userId);
			if (comment.replies) {
				comment.replies.forEach(reply => {
					if (reply.userId) userIds.add(reply.userId);
				});
			}
		});

		const users = await User.find({ userId: { $in: Array.from(userIds) } }).lean();
		const userMap = new Map(users.map(u => [u.userId, u]));

		const populatedComments = commentsList.map((comment) => {
			const commentator = userMap.get(comment.userId);
			if (!commentator || commentator.status === 'deleted' || commentator.status === 'banned' || allExcludedUserIds.includes(comment.userId)) {
				return null;
			}

			// Populate replies' author information
			const populatedReplies = (comment.replies || []).map((reply) => {
				const replier = userMap.get(reply.userId);
				if (!replier || replier.status === 'deleted' || replier.status === 'banned' || allExcludedUserIds.includes(reply.userId)) {
					return null;
				}
				return {
					_id: reply._id,
					id: reply._id,
					userId: reply.userId,
					content: reply.content,
					likes: reply.likes.length,
					likesList: reply.likes,
					isLiked: reply.likes.includes(myId),
					createdAt: reply.createdAt,
					user: {
						id: replier.userId,
						name: replier.name,
						avatar: replier.profileImage || null,
					}
				};
			}).filter(Boolean);

			return {
				_id: comment._id,
				id: comment._id,
				postId: comment.postId,
				userId: comment.userId,
				content: comment.content,
				likes: comment.likes.length,
				likesList: comment.likes,
				isLiked: comment.likes.includes(myId),
				isPinned: comment.isPinned,
				createdAt: comment.createdAt,
				replies: populatedReplies,
				user: {
					id: commentator.userId,
					name: commentator.name,
					avatar: commentator.profileImage || null,
				}
			};
		}).filter(Boolean);

		res.status(200).json(populatedComments);
	} catch (error) {
		console.error('Error fetching comments:', error.message);
		res.status(500).json({ message: 'Server error' });
	}
};

// POST /api/comments/create - Add comment
export const createComment = async (req, res) => {
	try {
		const user = req.user;
		if (req.isSuspended) {
			return res.status(403).json({ message: 'Suspended accounts cannot post comments (Spectator Mode)' });
		}

		const { postId, content } = req.body;
		if (!postId || !content) {
			return res.status(400).json({ message: 'postId and content are required' });
		}

		const post = await Post.findById(postId);
		if (!post) {
			return res.status(404).json({ message: 'Post not found' });
		}

		const comment = await Comment.create({
			postId,
			userId: user.userId,
			content,
			likes: [],
			isPinned: false,
			replies: [],
		});

		const commentPayload = {
			_id: comment._id,
			id: comment._id,
			postId: comment.postId,
			userId: comment.userId,
			content: comment.content,
			likes: 0,
			likesList: [],
			isPinned: false,
			replies: [],
			createdAt: comment.createdAt,
			user: {
				id: user.userId,
				name: user.name,
				avatar: user.profileImage,
			}
		};

		// Broadcast realtime comment creation via sockets
		const io = req.app.get('socketio');
		emitCommentCreate(io, postId, commentPayload);

		// Send notification to post owner if it's not a self-comment
		if (post.userId !== user.userId) {
			const notif = await Notification.create({
				userId: post.userId,
				senderId: user.userId,
				type: 'postComment',
				title: 'New Comment',
				message: `${user.name} commented on your post: "${content.substring(0, 25)}..."`,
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

		res.status(201).json(commentPayload);
	} catch (error) {
		console.error('Error creating comment:', error.message);
		res.status(500).json({ message: 'Server error' });
	}
};

// POST /api/comments/:commentId/reply - Add nested reply
export const createReply = async (req, res) => {
	try {
		const user = req.user;
		const { commentId } = req.params;
		const { content } = req.body;

		if (req.isSuspended) {
			return res.status(403).json({ message: 'Suspended accounts cannot reply' });
		}

		if (!content) {
			return res.status(400).json({ message: 'Reply content is required' });
		}

		const comment = await Comment.findById(commentId);
		if (!comment) {
			return res.status(404).json({ message: 'Comment not found' });
		}

		const replyObj = {
			userId: user.userId,
			content,
			likes: [],
		};

		comment.replies.push(replyObj);
		await comment.save();

		const latestReply = comment.replies[comment.replies.length - 1];

		const replyPayload = {
			_id: latestReply._id,
			id: latestReply._id,
			userId: latestReply.userId,
			content: latestReply.content,
			likes: 0,
			likesList: [],
			isLiked: false,
			createdAt: latestReply.createdAt,
			user: {
				id: user.userId,
				name: user.name,
				avatar: user.profileImage,
			}
		};

		// Broadcast comment update (which contains the new replies list) via sockets
		const io = req.app.get('socketio');
		if (io) {
			io.emit('comment_updated', { commentId: comment._id.toString(), comment });
		}

		// Notify comment author if it's not a self-reply
		if (comment.userId !== user.userId) {
			const notif = await Notification.create({
				userId: comment.userId,
				senderId: user.userId,
				type: 'postComment',
				title: 'New Reply',
				message: `replied to your comment: "${content.substring(0, 25)}..."`,
				relatedId: comment.postId,
			});

			sendRealtimeNotification(io, comment.userId, {
				...notif.toObject(),
				sender: {
					id: user.userId,
					name: user.name,
					avatar: user.profileImage,
				}
			});
		}

		// Notify post owner if they aren't the replier or the commentator
		const post = await Post.findById(comment.postId);
		const postOwnerId = post ? post.userId : null;
		if (postOwnerId && postOwnerId !== user.userId && postOwnerId !== comment.userId) {
			const commentAuthor = await User.findOne({ userId: comment.userId }).lean();
			const commentAuthorName = commentAuthor ? commentAuthor.name : 'someone';

			const notifPostOwner = await Notification.create({
				userId: postOwnerId,
				senderId: user.userId,
				type: 'postComment',
				title: 'New Reply on Post',
				message: `replied to ${commentAuthorName}'s comment on your post.`,
				relatedId: comment.postId,
			});

			sendRealtimeNotification(io, postOwnerId, {
				...notifPostOwner.toObject(),
				sender: {
					id: user.userId,
					name: user.name,
					avatar: user.profileImage,
				}
			});
		}

		res.status(201).json(replyPayload);
	} catch (error) {
		console.error('Error creating reply:', error.message);
		res.status(500).json({ message: 'Server error' });
	}
};

// POST /api/comments/:commentId/like - Like comment
export const likeComment = async (req, res) => {
	try {
		const myId = req.userId;
		const { commentId } = req.params;

		if (req.isSuspended) {
			return res.status(403).json({ message: 'Suspended accounts cannot like comments' });
		}

		const liker = await User.findOne({ userId: myId }).lean();
		const likerName = liker ? liker.name : 'Someone';

		const comment = await Comment.findById(commentId);
		if (comment) {
			// Toggle comment like
			const idx = comment.likes.indexOf(myId);
			const isLikeAdded = idx === -1;
			if (!isLikeAdded) comment.likes.splice(idx, 1);
			else comment.likes.push(myId);
			await comment.save();

			const io = req.app.get('socketio');
			if (io) io.emit('comment_updated', { commentId: comment._id.toString(), comment });

			if (isLikeAdded) {
				// Send notification to comment author
				if (comment.userId !== myId) {
					const notif = await Notification.create({
						userId: comment.userId,
						senderId: myId,
						type: 'commentLike',
						title: 'Liked Comment',
						message: `liked your comment: "${comment.content.substring(0, 25)}..."`,
						relatedId: comment.postId,
					});

					sendRealtimeNotification(io, comment.userId, {
						...notif.toObject(),
						sender: {
							id: myId,
							name: likerName,
							avatar: liker?.profileImage || null,
						}
					});
				}

				// Send notification to post owner
				const post = await Post.findById(comment.postId);
				const postOwnerId = post ? post.userId : null;
				if (postOwnerId && postOwnerId !== myId && postOwnerId !== comment.userId) {
					const commentAuthor = await User.findOne({ userId: comment.userId }).lean();
					const commentAuthorName = commentAuthor ? commentAuthor.name : 'someone';

					const notifPostOwner = await Notification.create({
						userId: postOwnerId,
						senderId: myId,
						type: 'commentLike',
						title: 'Comment Liked on Post',
						message: `liked ${commentAuthorName}'s comment on your post.`,
						relatedId: comment.postId,
					});

					sendRealtimeNotification(io, postOwnerId, {
						...notifPostOwner.toObject(),
						sender: {
							id: myId,
							name: likerName,
							avatar: liker?.profileImage || null,
						}
					});
				}
			}

			return res.status(200).json({ success: true, likesCount: comment.likes.length });
		}

		// If not comment, check if it's a nested reply in any comment
		const parentComment = await Comment.findOne({ 'replies._id': commentId });
		if (!parentComment) {
			return res.status(404).json({ message: 'Comment or reply not found' });
		}

		const reply = parentComment.replies.id(commentId);
		const idx = reply.likes.indexOf(myId);
		const isLikeAdded = idx === -1;
		if (!isLikeAdded) reply.likes.splice(idx, 1);
		else reply.likes.push(myId);

		await parentComment.save();

		const io = req.app.get('socketio');
		if (io) io.emit('comment_updated', { commentId: parentComment._id.toString(), comment: parentComment });

		if (isLikeAdded) {
			// Send notification to reply author
			if (reply.userId !== myId) {
				const notif = await Notification.create({
					userId: reply.userId,
					senderId: myId,
					type: 'commentLike',
					title: 'Liked Reply',
					message: `liked your reply: "${reply.content.substring(0, 25)}..."`,
					relatedId: parentComment.postId,
				});

				sendRealtimeNotification(io, reply.userId, {
					...notif.toObject(),
					sender: {
						id: myId,
						name: likerName,
						avatar: liker?.profileImage || null,
					}
				});
			}

			// Send notification to post owner
			const post = await Post.findById(parentComment.postId);
			const postOwnerId = post ? post.userId : null;
			if (postOwnerId && postOwnerId !== myId && postOwnerId !== reply.userId) {
				const replyAuthor = await User.findOne({ userId: reply.userId }).lean();
				const replyAuthorName = replyAuthor ? replyAuthor.name : 'someone';

				const notifPostOwner = await Notification.create({
					userId: postOwnerId,
					senderId: myId,
					type: 'commentLike',
					title: 'Reply Liked on Post',
					message: `liked ${replyAuthorName}'s reply on your post.`,
					relatedId: parentComment.postId,
				});

				sendRealtimeNotification(io, postOwnerId, {
					...notifPostOwner.toObject(),
					sender: {
						id: myId,
						name: likerName,
						avatar: liker?.profileImage || null,
					}
				});
			}
		}

		res.status(200).json({ success: true, likesCount: reply.likes.length });
	} catch (error) {
		console.error('Error liking comment/reply:', error.message);
		res.status(500).json({ message: 'Server error' });
	}
};

// PATCH /api/comments/:commentId/pin - Pin comment
export const pinComment = async (req, res) => {
	try {
		const user = req.user;
		const { commentId } = req.params;

		if (req.isSuspended) {
			return res.status(403).json({ message: 'Suspended accounts cannot pin comments' });
		}

		const comment = await Comment.findById(commentId);
		if (!comment) {
			return res.status(404).json({ message: 'Comment not found' });
		}

		const post = await Post.findById(comment.postId);
		if (!post) {
			return res.status(404).json({ message: 'Post not found' });
		}

		// Only post author can pin a comment on their post
		if (post.userId !== user.userId) {
			return res.status(403).json({ message: 'Only post owner can pin comments' });
		}

		const nextState = !comment.isPinned;

		if (nextState === true) {
			// Unpin other comments for this post
			await Comment.updateMany({ postId: comment.postId, isPinned: true }, { $set: { isPinned: false } });
		}

		comment.isPinned = nextState;
		await comment.save();

		const io = req.app.get('socketio');
		if (io) io.emit('comment_updated', { commentId: comment._id.toString(), comment });

		res.status(200).json(comment);
	} catch (error) {
		console.error('Error pinning comment:', error.message);
		res.status(500).json({ message: 'Server error' });
	}
};

// PATCH /api/comments/:commentId - Edit comment
export const editComment = async (req, res) => {
	try {
		const user = req.user;
		const { commentId } = req.params;
		const { content } = req.body;

		if (req.isSuspended) {
			return res.status(403).json({ message: 'Suspended accounts cannot edit comments' });
		}

		if (!content) {
			return res.status(400).json({ message: 'Content is required' });
		}

		const comment = await Comment.findById(commentId);
		if (comment) {
			if (comment.userId !== user.userId) {
				return res.status(403).json({ message: 'Unauthorized action' });
			}
			comment.content = content;
			await comment.save();

			const io = req.app.get('socketio');
			if (io) io.emit('comment_updated', { commentId: comment._id.toString(), comment });

			return res.status(200).json(comment);
		}

		// Check if it is a reply
		const parentComment = await Comment.findOne({ 'replies._id': commentId });
		if (!parentComment) {
			return res.status(404).json({ message: 'Comment or reply not found' });
		}

		const reply = parentComment.replies.id(commentId);
		if (reply.userId !== user.userId) {
			return res.status(403).json({ message: 'Unauthorized action' });
		}

		reply.content = content;
		await parentComment.save();

		const io = req.app.get('socketio');
		if (io) io.emit('comment_updated', { commentId: parentComment._id.toString(), comment: parentComment });

		res.status(200).json(reply);
	} catch (error) {
		console.error('Error editing comment/reply:', error.message);
		res.status(500).json({ message: 'Server error' });
	}
};

// DELETE /api/comments/:commentId - Delete comment
export const deleteComment = async (req, res) => {
	try {
		const user = req.user;
		const { commentId } = req.params;

		const comment = await Comment.findById(commentId);
		if (comment) {
			// Author of comment or author of post can delete comment
			const post = await Post.findById(comment.postId);
			if (comment.userId !== user.userId && (!post || post.userId !== user.userId) && user.role !== 'admin') {
				return res.status(403).json({ message: 'Unauthorized action' });
			}

			await Comment.findByIdAndDelete(commentId);

			const io = req.app.get('socketio');
			if (io) io.emit('comment_deleted', { commentId, postId: comment.postId.toString() });

			return res.status(200).json({ success: true, message: 'Comment deleted successfully' });
		}

		// Check if it is a reply
		const parentComment = await Comment.findOne({ 'replies._id': commentId });
		if (!parentComment) {
			return res.status(404).json({ message: 'Comment or reply not found' });
		}

		const reply = parentComment.replies.id(commentId);
		const post = await Post.findById(parentComment.postId);
		if (reply.userId !== user.userId && (!post || post.userId !== user.userId) && user.role !== 'admin') {
			return res.status(403).json({ message: 'Unauthorized action' });
		}

		parentComment.replies.pull(commentId);
		await parentComment.save();

		const io = req.app.get('socketio');
		if (io) io.emit('comment_updated', { commentId: parentComment._id.toString(), comment: parentComment });

		res.status(200).json({ success: true, message: 'Reply deleted successfully' });
	} catch (error) {
		console.error('Error deleting comment/reply:', error.message);
		res.status(500).json({ message: 'Server error' });
	}
};

// POST /api/comments/:commentId/report - Report comment
export const reportComment = async (req, res) => {
	try {
		const reporterId = req.userId;
		const { commentId } = req.params;
		const { reason } = req.body;

		if (!reason) {
			return res.status(400).json({ message: 'Reason is required' });
		}

		const report = await Report.create({
			reporterId,
			targetType: 'comment',
			targetId: commentId,
			reason,
			status: 'pending',
		});

		// Fetch details to build the admin notification
		const reporter = await User.findOne({ userId: reporterId });
		const comment = await Comment.findById(commentId);
		const post = comment ? await Post.findById(comment.postId) : null;
		const targetUserDoc = comment ? await User.findOne({ userId: comment.userId }) : null;

		const adminNotif = await AdminNotification.create({
			type: 'commentReport',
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
			targetPost: post ? {
				id: post._id.toString(),
				content: post.content || '',
				user: {
					name: post.creatorName || 'Author',
				}
			} : null,
			targetComment: comment ? {
				id: commentId,
				content: comment.content || '',
				createdAt: comment.createdAt,
			} : null,
			reason,
			preview: `Reported comment: "${reason}"`,
		});

		// Notify admins about the reported comment (realtime socket)
		const io = req.app.get('socketio');
		if (io) {
			io.emit('admin_notification', {
				...adminNotif.toObject(),
				id: adminNotif._id.toString(),
			});
		}

		res.status(201).json({ success: true, report });
	} catch (error) {
		console.error('Error reporting comment:', error.message);
		res.status(500).json({ message: 'Server error' });
	}
};
