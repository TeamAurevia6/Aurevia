import { mockUsers as localMockUsers } from '../mock/mockUsers';
import { mockProfiles as libMockProfiles } from '../lib/mockUsers';
import { mockActivities } from '../mock/mockActivities';
import { getCurrentUser } from './authService';
import { getActivity } from './sharedStateService';

/**
 * Initialize blocked users in localStorage if not already present.
 * Looks for any user with `blocked: true` in mock users/profiles.
 */
export const initBlockedUsers = () => {
  const stored = localStorage.getItem('aurevia_blocked_user_ids');
  if (!stored) {
    const blockedIds = new Set();
    localMockUsers.forEach(u => {
      if (u.blocked) blockedIds.add(u.id.toString());
    });
    libMockProfiles.forEach(p => {
      if (p.blocked) blockedIds.add(p.id.toString());
    });
    const initial = Array.from(blockedIds);
    localStorage.setItem('aurevia_blocked_user_ids', JSON.stringify(initial));
    return initial;
  }
  return JSON.parse(stored);
};

/**
 * Get all users currently blocked by the logged-in user.
 */
export const getBlockedUsers = () => {
  const currentUser = getCurrentUser();
  if (!currentUser) return [];

  // Ensure initialized
  const blockedIds = new Set(initBlockedUsers());

  // Also check dynamic connection blocks in localStorage: aurevia_conn_{myId}_{theirId} = 'blocked'
  const connPrefix = `aurevia_conn_${currentUser.id}_`;
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith(connPrefix)) {
      const val = localStorage.getItem(key);
      const targetUserId = key.substring(connPrefix.length);
      if (val === 'blocked') {
        blockedIds.add(targetUserId);
      } else if (val === 'none' || val === 'connected' || val === 'requested') {
        blockedIds.delete(targetUserId);
      }
    }
  }

  // Find detailed user info from mock users / profiles
  const result = [];
  blockedIds.forEach(id => {
    const user = localMockUsers.find(u => u.id.toString() === id.toString()) ||
                 libMockProfiles.find(p => p.id.toString() === id.toString());
    if (user) {
      result.push({
        id: user.id,
        name: user.name,
        avatar: user.avatar || `https://i.pravatar.cc/150?u=${encodeURIComponent(user.name)}`,
        role: user.role,
        designation: user.designation || user.bio || 'Aurevia Member',
      });
    }
  });

  return result;
};

/**
 * Block a user.
 */
export const blockUser = (userId) => {
  const currentUser = getCurrentUser();
  if (!currentUser) return;

  const blockedList = initBlockedUsers();
  if (!blockedList.includes(userId.toString())) {
    blockedList.push(userId.toString());
    localStorage.setItem('aurevia_blocked_user_ids', JSON.stringify(blockedList));
  }

  // Sync connection state
  const connKey = `aurevia_conn_${currentUser.id}_${userId}`;
  localStorage.setItem(connKey, 'blocked');

  // Trigger app-wide sync
  window.dispatchEvent(new Event('aurevia_connection_change'));
  window.dispatchEvent(new Event('aurevia_blocked_users_change'));
};

/**
 * Unblock a user.
 */
export const unblockUser = (userId) => {
  const currentUser = getCurrentUser();
  if (!currentUser) return;

  const blockedList = initBlockedUsers();
  const updatedList = blockedList.filter(id => id.toString() !== userId.toString());
  localStorage.setItem('aurevia_blocked_user_ids', JSON.stringify(updatedList));

  // Sync connection state to 'none'
  const connKey = `aurevia_conn_${currentUser.id}_${userId}`;
  localStorage.setItem(connKey, 'none');

  // Trigger app-wide sync
  window.dispatchEvent(new Event('aurevia_connection_change'));
  window.dispatchEvent(new Event('aurevia_blocked_users_change'));
};

/**
 * Update the user password in sessionStorage database.
 */
export const changePassword = async (newPassword) => {
  const currentUser = getCurrentUser();
  if (!currentUser) throw new Error('Not authenticated');

  // Load backend simulated DB
  const dbUsersStr = sessionStorage.getItem('alumni_student_users');
  if (dbUsersStr) {
    const dbUsers = JSON.parse(dbUsersStr);
    const index = dbUsers.findIndex(u => u.id.toString() === currentUser.id.toString());
    if (index !== -1) {
      dbUsers[index].password = newPassword;
      sessionStorage.setItem('alumni_student_users', JSON.stringify(dbUsers));
      return { success: true, message: 'Password updated successfully' };
    }
  }

  return { success: true, message: 'Password updated successfully' };
};

/**
 * Get activity log for the logged-in user.
 */
export const getActivities = async (tab = 'likes') => {
  const currentUser = getCurrentUser();
  if (!currentUser) return [];

  const userKey = currentUser.id.toString();

  // For likes, since likes are binary (liked vs unliked), we only show what is currently in aurevia_likes.
  if (tab === 'likes') {
    let stored = localStorage.getItem('aurevia_likes');
    if (!stored) {
      const activitiesData = mockActivities[userKey] || mockActivities['u_student_1'];
      const initialLikes = activitiesData ? (activitiesData.likes || []) : [];
      localStorage.setItem('aurevia_likes', JSON.stringify(initialLikes));
      stored = JSON.stringify(initialLikes);
    }
    const likedList = JSON.parse(stored || '[]');
    await new Promise(resolve => setTimeout(resolve, 500));
    return likedList;
  }

  // For other tabs (comments, tags, posts), we merge mock seed data with dynamic localStorage changes.
  const activitiesData = mockActivities[userKey] || mockActivities['u_student_1'];
  const staticList = activitiesData ? (activitiesData[tab] || []) : [];
  const dynamicList = getActivity(tab);
  const combined = [...dynamicList, ...staticList];

  // De-duplicate items by id or _id
  const seen = new Set();
  const unique = combined.filter(item => {
    const itemId = item.id || item._id;
    if (!itemId) return true;
    const key = itemId.toString();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  // Simulate loading lag
  await new Promise(resolve => setTimeout(resolve, 500));

  return unique;
};
