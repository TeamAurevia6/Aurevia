import api from './api';
import { getCurrentUser } from './authService';

/**
 * Get all users currently blocked by the logged-in user.
 */
export const getBlockedUsers = async () => {
  const currentUser = getCurrentUser();
  if (!currentUser) return [];

  try {
    const res = await api.get('/api/users/blocked');
    return res.data || [];
  } catch (err) {
    console.error('Failed to fetch blocked users from database:', err);
    return [];
  }
};

/**
 * Block a user.
 */
export const blockUser = async (userId) => {
  const currentUser = getCurrentUser();
  if (!currentUser) return;

  try {
    await api.post('/api/connections/respond', { senderId: userId, action: 'block' });
    
    // Dispatch events to refresh frontend screens
    window.dispatchEvent(new Event('aurevia_connection_change'));
    window.dispatchEvent(new Event('aurevia_blocked_users_change'));
  } catch (err) {
    console.error('Failed to block user in database:', err);
    throw err;
  }
};

/**
 * Unblock a user.
 */
export const unblockUser = async (userId) => {
  const currentUser = getCurrentUser();
  if (!currentUser) return;

  try {
    await api.post('/api/connections/respond', { senderId: userId, action: 'unblock' });
    
    // Dispatch events to refresh frontend screens
    window.dispatchEvent(new Event('aurevia_connection_change'));
    window.dispatchEvent(new Event('aurevia_blocked_users_change'));
  } catch (err) {
    console.error('Failed to unblock user in database:', err);
    throw err;
  }
};

/**
 * Update the user password in database.
 */
export const changePassword = async (newPassword) => {
  const currentUser = getCurrentUser();
  if (!currentUser) throw new Error('Not authenticated');

  try {
    await api.patch('/api/admin/settings/password', { newPassword });
    return { success: true, message: 'Password updated successfully' };
  } catch (err) {
    console.error('Failed to update password on database:', err);
    throw err;
  }
};

/**
 * Get activity log for the logged-in user.
 */
export const getActivities = async (tab = 'likes') => {
  const currentUser = getCurrentUser();
  if (!currentUser) return [];

  try {
    const resPosts = await api.get('/api/posts');
    const allPosts = resPosts.data || [];

    if (tab === 'posts') {
      return allPosts.filter(p => p.userId === currentUser.id);
    } else if (tab === 'tags') {
      return allPosts.filter(p => p.taggedUsers && p.taggedUsers.some(tu => tu.id === currentUser.id));
    } else if (tab === 'likes') {
      return allPosts.filter(p => p.isLiked || (p.likesList && p.likesList.includes(currentUser.id)));
    } else if (tab === 'comments') {
      const userComments = [];
      for (const post of allPosts) {
        try {
          const commentRes = await api.get(`/api/comments/${post.id}`);
          const comments = commentRes.data || [];
          comments.forEach(c => {
            if (c.user && c.user.id === currentUser.id) {
              userComments.push({
                _id: c._id || c.id,
                id: c._id || c.id,
                commentId: c._id || c.id,
                postId: post.id,
                postContent: post.content,
                postAuthor: post.user?.name || 'Aurevia User',
                content: c.content || c.text,
                createdAt: c.createdAt,
                post: post
              });
            }
            if (c.replies && c.replies.length > 0) {
              c.replies.forEach(r => {
                const rUserId = r.userId || r.user?.id;
                if (rUserId === currentUser.id) {
                  userComments.push({
                    _id: r._id || r.id,
                    id: r._id || r.id,
                    commentId: c._id || c.id,
                    postId: post.id,
                    postContent: post.content,
                    postAuthor: post.user?.name || 'Aurevia User',
                    content: r.content || r.text,
                    createdAt: r.createdAt,
                    post: post
                  });
                }
              });
            }
          });
        } catch (e) {
          console.error("Failed to load comments for activity post:", post.id, e);
        }
      }
      return userComments;
    }
  } catch (err) {
    console.error('Failed to get activities:', err);
    return [];
  }

  return [];
};
