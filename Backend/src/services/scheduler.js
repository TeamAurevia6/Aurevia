import Post from '../models/Post.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import TokenBlacklist from '../models/TokenBlacklist.js';
import { sendRealtimeNotification } from '../socket/notification.socket.js';

const runScheduledTasks = async (io) => {
	try {
		const now = new Date();

		// 1. Publish scheduled posts
		const scheduledPosts = await Post.find({
			isScheduled: true,
			scheduledAt: { $lte: now },
		});

		if (scheduledPosts.length > 0) {
			console.log(
				`📢 Found ${scheduledPosts.length} scheduled posts to publish.`,
			);

			for (const post of scheduledPosts) {
				post.isScheduled = false;
				await post.save();

				console.log(
					`✅ Published post ${post._id} by user ${post.userId}`,
				);

				// Emit socket updates to all connected users to refresh feed
				if (io) {
					io.emit('post_published', {
						postId: post._id,
						userId: post.userId,
					});
				}

				// Trigger notification for the owner of the scheduled post
				try {
					const contentSnippet = post.content ? post.content.substring(0, 30) : (post.image ? 'Image Post' : 'Post');
					const ownerNotif = await Notification.create({
						userId: post.userId,
						senderId: 'system',
						type: 'postPublished',
						title: 'Scheduled post published',
						message: `Your scheduled post "${contentSnippet}..." has been published successfully!`,
						relatedId: post._id.toString(),
					});

					if (io) {
						sendRealtimeNotification(io, post.userId, {
							...ownerNotif.toObject(),
							sender: {
								id: 'admin',
								name: 'System Admin',
								avatar: null,
								designation: 'Aurevia Administrator',
							},
						});
					}
				} catch (notifErr) {
					console.error('Error creating owner notification for scheduled post:', notifErr.message);
				}

				// Trigger notifications for tagged users
				if (
					Array.isArray(post.taggedUsers) &&
					post.taggedUsers.length > 0
				) {
					const author = await User.findOne({
						userId: post.userId,
					}).lean();
					if (author) {
						await Promise.all(
							post.taggedUsers.map(async (tId) => {
								const notif = await Notification.create({
									userId: tId,
									senderId: post.userId,
									type: 'tagged',
									title: 'You were tagged in a post',
									message: `${author.name} tagged you in a post: "${post.content.substring(0, 30)}..."`,
									relatedId: post._id.toString(),
								});

								if (io) {
									sendRealtimeNotification(io, tId, {
										...notif.toObject(),
										sender: {
											id: author.userId,
											name: author.name,
											avatar: author.profileImage,
											designation: author.designation,
										},
									});
								}
							}),
						);
					}
				}
			}
		}

		// 2. Fallback token blacklist database cleanup (MongoDB TTL index already handles this, but safety fallback)
		const cleanupResult = await TokenBlacklist.deleteMany({
			expiresAt: { $lt: now },
		});
		if (cleanupResult.deletedCount > 0) {
			console.log(
				`🧹 Cleaned up ${cleanupResult.deletedCount} expired blacklisted tokens.`,
			);
		}
	} catch (error) {
		console.error('Error running scheduled tasks:', error.message);
	}
};

export const startScheduler = (io) => {
	// Bulletproof Try-Catch fallback strategy:
	// If node-cron is not installed/runnable on the system yet, fallback to a standard setInterval check.
	try {
		// Attempt dynamic import of node-cron
		import('node-cron')
			.then((cron) => {
				// Run every minute
				cron.default.schedule('* * * * *', () => {
					runScheduledTasks(io);
				});
			})
			.catch((err) => {
				throw err;
			});
	} catch (error) {
		console.warn(
			'⚠️ node-cron package load failed, falling back to setInterval loop scheduler.',
		);

		// Fallback setInterval checking every 60 seconds
		setInterval(() => {
			runScheduledTasks(io);
		}, 60000);

		console.log(
			'✅ Standard setInterval scheduler loop started (every 60s).',
		);
	}
};
