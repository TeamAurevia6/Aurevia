import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { adminNotificationService } from '../services/adminNotificationService';

const AdminNotificationContext = createContext(null);

export const useAdminNotifications = () => {
	const context = useContext(AdminNotificationContext);
	if (!context) {
		throw new Error('useAdminNotifications must be used within an AdminNotificationProvider');
	}
	return context;
};

export const formatNotificationTime = (createdAt) => {
	const diffMs = Date.now() - new Date(createdAt).getTime();
	const diffMin = Math.floor(diffMs / 60000);
	const diffHr = Math.floor(diffMin / 60);
	const diffDay = Math.floor(diffHr / 24);

	if (diffMin < 1) return 'Just now';
	if (diffMin < 60) return `${diffMin} min${diffMin > 1 ? 's' : ''} ago`;
	if (diffHr < 24) return `${diffHr} hr${diffHr > 1 ? 's' : ''} ago`;
	return `${diffDay} day${diffDay > 1 ? 's' : ''} ago`;
};

export const AdminNotificationProvider = ({ children }) => {
	const [notifications, setNotifications] = useState([]);
	const [unreadCount, setUnreadCount] = useState(0);
	const [loading, setLoading] = useState(true);
	
	// Modal selection state
	const [selectedPost, setSelectedPost] = useState(null);
	const [selectedComment, setSelectedComment] = useState(null);

	const loadNotifications = useCallback(async (showLoading = true) => {
		if (showLoading) setLoading(true);
		try {
			const data = await adminNotificationService.getNotifications();
			setNotifications(data);
			setUnreadCount(data.filter(n => !n.isRead).length);
		} catch (error) {
			console.error('Failed to load admin notifications:', error);
		} finally {
			if (showLoading) setLoading(false);
		}
	}, []);

	useEffect(() => {
		loadNotifications(true);

		const handleNotificationsChange = () => {
			loadNotifications(false);
		};

		// Listen to notification change broadcasts (e.g. from service writes)
		window.addEventListener('aurevia_admin_notifications_change', handleNotificationsChange);
		
		// Add storage listener to sync across tabs if they share storage
		window.addEventListener('storage', handleNotificationsChange);

		// Periodically poll cookie to sync cross-port modifications instantly
		const interval = setInterval(() => {
			loadNotifications(false);
		}, 3000);

		return () => {
			window.removeEventListener('aurevia_admin_notifications_change', handleNotificationsChange);
			window.removeEventListener('storage', handleNotificationsChange);
			clearInterval(interval);
		};
	}, [loadNotifications]);

	// Actions
	const markRead = async (id) => {
		// Optimistic update
		setNotifications((prev) =>
			prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
		);
		setUnreadCount((prev) => Math.max(0, prev - 1));

		try {
			await adminNotificationService.markRead(id);
		} catch (error) {
			console.error('Failed to mark notification as read:', error);
			loadNotifications(false); // revert
		}
	};

	const markAllRead = async () => {
		// Optimistic update
		setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
		setUnreadCount(0);

		try {
			await adminNotificationService.markAllRead();
		} catch (error) {
			console.error('Failed to mark all notifications as read:', error);
			loadNotifications(false); // revert
		}
	};

	const clearAll = async () => {
		// Optimistic update
		setNotifications([]);
		setUnreadCount(0);

		try {
			await adminNotificationService.clearAll();
		} catch (error) {
			console.error('Failed to clear notifications:', error);
			loadNotifications(false); // revert
		}
	};

	const getGroupedNotifications = () => {
		const groups = {
			'Today': [],
			'Yesterday': [],
			'Last 3 Days': [],
			'Last 5 Days': [],
			'Last 7 Days': [],
			'Older': []
		};

		const now = new Date();
		const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
		const startOfYesterday = new Date(startOfToday.getTime() - 24 * 60 * 60 * 1000);
		const startOfThreeDaysAgo = new Date(startOfToday.getTime() - 3 * 24 * 60 * 60 * 1000);
		const startOfFiveDaysAgo = new Date(startOfToday.getTime() - 5 * 24 * 60 * 60 * 1000);
		const startOfSevenDaysAgo = new Date(startOfToday.getTime() - 7 * 24 * 60 * 60 * 1000);

		notifications.forEach((n) => {
			const created = new Date(n.createdAt);
			if (created >= startOfToday) {
				groups['Today'].push(n);
			} else if (created >= startOfYesterday) {
				groups['Yesterday'].push(n);
			} else if (created >= startOfThreeDaysAgo) {
				groups['Last 3 Days'].push(n);
			} else if (created >= startOfFiveDaysAgo) {
				groups['Last 5 Days'].push(n);
			} else if (created >= startOfSevenDaysAgo) {
				groups['Last 7 Days'].push(n);
			} else {
				groups['Older'].push(n);
			}
		});

		// Filter empty groups out
		return Object.entries(groups).reduce((acc, [key, value]) => {
			if (value.length > 0) {
				acc[key] = value;
			}
			return acc;
		}, {});
	};

	const markActionTaken = async (id) => {
		setNotifications((prev) =>
			prev.map((n) => (n.id === id ? { ...n, actionTaken: true, isRead: true } : n))
		);
		try {
			await adminNotificationService.markActionTaken(id);
		} catch (error) {
			console.error(error);
			loadNotifications(false);
		}
	};

	const markActionTakenForUser = async (userId) => {
		setNotifications((prev) =>
			prev.map((n) => (n.targetUser?.id?.toString() === userId.toString() ? { ...n, actionTaken: true, isRead: true } : n))
		);
		try {
			await adminNotificationService.markActionTakenForUser(userId);
		} catch (error) {
			console.error(error);
			loadNotifications(false);
		}
	};

	const deletePostSync = (postId) => {
		adminNotificationService.deletePostSync(postId);
	};

	const deleteCommentSync = (commentId) => {
		adminNotificationService.deleteCommentSync(commentId);
	};

	const value = {
		notifications,
		unreadCount,
		loading,
		selectedPost,
		setSelectedPost,
		selectedComment,
		setSelectedComment,
		markRead,
		markAllRead,
		clearAll,
		markActionTaken,
		markActionTakenForUser,
		deletePostSync,
		deleteCommentSync,
		getGroupedNotifications
	};

	return (
		<AdminNotificationContext.Provider value={value}>
			{children}
		</AdminNotificationContext.Provider>
	);
};
