import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCurrentUser, isAuthenticated } from '../services/authService';
import Sidebar from '../components/Dashboard/Sidebar/Sidebar';
import MobileSidebar from '../components/Dashboard/Sidebar/MobileSidebar';
import NotificationHeader from '../components/notification/NotificationHeader';
import NotificationList from '../components/notification/NotificationList';
import Toast from '../components/shared/Toast';
import useToast from '../hooks/useToast';
import api from '../services/api';

/**
 * NotificationPage — Full notification center with sidebar layout.
 *
 * Features:
 * - Timeline-grouped notifications
 * - Sync request accept/reject
 * - Mark as read / Mark all read
 * - Clear all notifications
 * - Loading, empty, and error states
 * - Responsive layout (desktop/tablet/mobile)
 */
export default function NotificationPage() {
	const navigate = useNavigate();
	const { toasts, addToast, removeToast } = useToast();
	const [currentUser] = useState(() => getCurrentUser());

	// ── State ──────────────────────────────────────────────────────
	const [notifications, setNotifications] = useState([]);
	const [unreadCount, setUnreadCount] = useState(0);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(false);

	// ── Auth guard ─────────────────────────────────────────────────
	useEffect(() => {
		if (!isAuthenticated() || !currentUser) {
			navigate('/login');
		}
	}, [currentUser, navigate]);

	// ── Fetch notifications ────────────────────────────────────────
	const fetchNotifications = useCallback(async () => {
		try {
			setLoading(true);
			setError(false);
			const res = await api.get('/api/notifications');
			const data = res.data || [];

			// Filter out notifications from blocked users
			const blockedIds = JSON.parse(localStorage.getItem('aurevia_blocked_user_ids') || '[]');
			const userStr = localStorage.getItem('user') || sessionStorage.getItem('user');
			const myId = userStr ? JSON.parse(userStr).id : '';
			
			const filteredData = data.filter((n) => {
				const senderId = n.senderId || n.sender?.id || n.sender?._id;
				if (senderId) {
					if (blockedIds.includes(senderId.toString())) return false;
					if (localStorage.getItem(`aurevia_conn_${myId}_${senderId}`) === 'blocked') return false;
				}
				return true;
			});

			// Sort by newest first
			filteredData.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

			setNotifications(filteredData);
			setUnreadCount(filteredData.filter((n) => !n.isRead).length);
		} catch (err) {
			console.error('Failed to fetch notifications:', err);
			setError(true);
		} finally {
			setLoading(false);
		}
	}, []);

	useEffect(() => {
		fetchNotifications();
	}, [fetchNotifications]);

	// ── Mark single notification as read ───────────────────────────
	const handleMarkRead = useCallback(
		async (notificationId) => {
			// Optimistic update
			setNotifications((prev) =>
				prev.map((n) =>
					n._id === notificationId ? { ...n, isRead: true } : n
				)
			);
			setUnreadCount((prev) => Math.max(0, prev - 1));

			try {
				await api.patch(`/api/notifications/${notificationId}/read`);
			} catch {
				// Revert on failure
				setNotifications((prev) =>
					prev.map((n) =>
						n._id === notificationId ? { ...n, isRead: false } : n
					)
				);
				setUnreadCount((prev) => prev + 1);
			}
		},
		[]
	);

	// ── Mark all as read ───────────────────────────────────────────
	const handleMarkAllRead = useCallback(async () => {
		const previousNotifs = [...notifications];
		const previousCount = unreadCount;

		// Optimistic update
		setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
		setUnreadCount(0);
		addToast('All notifications marked as read', 'success');

		try {
			await api.patch('/api/notifications/mark-all-read');
		} catch {
			// Revert
			setNotifications(previousNotifs);
			setUnreadCount(previousCount);
			addToast('Failed to mark all as read', 'error');
		}
	}, [notifications, unreadCount, addToast]);

	// ── Clear all notifications ────────────────────────────────────
	const handleClearAll = useCallback(async () => {
		const previousNotifs = [...notifications];

		// Optimistic update
		setNotifications([]);
		setUnreadCount(0);
		addToast('All notifications cleared', 'success');

		try {
			await api.patch('/api/notifications/clear-all');
		} catch {
			// Revert
			setNotifications(previousNotifs);
			setUnreadCount(previousNotifs.filter((n) => !n.isRead).length);
			addToast('Failed to clear notifications', 'error');
		}
	}, [notifications, addToast]);

	// ── Accept sync request ────────────────────────────────────────
	const handleAcceptSync = useCallback(
		async (requestId) => {
			const currentUser = getCurrentUser();
			if (currentUser && currentUser.suspendedUntil && new Date(currentUser.suspendedUntil) > new Date()) {
				addToast('Your account is suspended. Action disabled.', 'error');
				return;
			}
			// Optimistic update: mark the notification as handled
			setNotifications((prev) =>
				prev.map((n) =>
					n.requestId === requestId
						? { ...n, isRead: true, _handled: true, _handledAction: 'accept' }
						: n
				)
			);
			setUnreadCount((prev) => Math.max(0, prev - 1));

			try {
				await api.patch('/api/connections/respond', {
					requestId,
					action: 'accept',
				});
				addToast('Sync request accepted! You are now connected.', 'success');
			} catch {
				// Revert
				setNotifications((prev) =>
					prev.map((n) =>
						n.requestId === requestId
							? { ...n, _handled: false, _handledAction: null }
							: n
					)
				);
				addToast('Failed to accept sync request', 'error');
			}
		},
		[addToast]
	);

	// ── Reject sync request ────────────────────────────────────────
	const handleRejectSync = useCallback(
		async (requestId) => {
			const currentUser = getCurrentUser();
			if (currentUser && currentUser.suspendedUntil && new Date(currentUser.suspendedUntil) > new Date()) {
				addToast('Your account is suspended. Action disabled.', 'error');
				return;
			}
			// Optimistic update
			setNotifications((prev) =>
				prev.map((n) =>
					n.requestId === requestId
						? { ...n, isRead: true, _handled: true, _handledAction: 'reject' }
						: n
				)
			);
			setUnreadCount((prev) => Math.max(0, prev - 1));

			try {
				await api.patch('/api/connections/respond', {
					requestId,
					action: 'reject',
				});
				addToast('Sync request declined', 'info');
			} catch {
				setNotifications((prev) =>
					prev.map((n) =>
						n.requestId === requestId
							? { ...n, _handled: false, _handledAction: null }
							: n
					)
				);
				addToast('Failed to decline sync request', 'error');
			}
		},
		[addToast]
	);

	// ── Reply to comment notification ──────────────────────────────
	const handleReply = useCallback(
		(notification) => {
			// Navigate to post with comment context
			if (notification.relatedPostId) {
				navigate(`/post/${notification.relatedPostId}`, {
					state: {
						openComments: true,
						commentId: notification.relatedCommentId,
						replyToUser: notification.sender?.name,
					},
				});
			}
		},
		[navigate]
	);

	if (!currentUser) return null;

	return (
		<div className="min-h-screen bg-gray-50/80">
			{/* Mobile sidebar + top bar */}
			<MobileSidebar currentUser={currentUser} />

			<div className="flex">
				{/* Left sidebar — desktop */}
				<Sidebar currentUser={currentUser} />

				{/* Center notification panel */}
				<main className="flex-1 min-w-0 flex flex-col min-h-screen pt-19 pb-7 px-4 sm:px-7 lg:pt-7 bg-linear-to-br from-[#83c8f5]/65 via-[#eff4f9]/85 to-[#83c8f5]/65">
					<div className="max-w-2xl mx-auto w-full space-y-5">
						{/* Header */}
						<NotificationHeader
							unreadCount={unreadCount}
							totalCount={notifications.length}
							onMarkAllRead={handleMarkAllRead}
							onClearAll={handleClearAll}
						/>

						{/* Notification list */}
						<NotificationList
							notifications={notifications}
							loading={loading}
							error={error}
							onRetry={fetchNotifications}
							onMarkRead={handleMarkRead}
							onAcceptSync={handleAcceptSync}
							onRejectSync={handleRejectSync}
							onReply={handleReply}
						/>
					</div>
				</main>
			</div>

			{/* Toast notifications */}
			<Toast toasts={toasts} removeToast={removeToast} />
		</div>
	);
}
