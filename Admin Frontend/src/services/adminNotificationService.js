import { mockAdminNotifications } from '../mock/mockAdminNotifications';

const getCookie = (name) => {
	const value = `; ${document.cookie}`;
	const parts = value.split(`; ${name}=`);
	if (parts.length === 2) return decodeURIComponent(parts.pop().split(';').shift());
	return null;
};

const setCookie = (name, value) => {
	document.cookie = `${name}=${encodeURIComponent(JSON.stringify(value))}; path=/; max-age=31536000`;
};

const getSharedNotifications = () => {
	try {
		const raw = getCookie('aurevia_admin_notifications_sync');
		return raw ? JSON.parse(raw) : [];
	} catch (e) {
		return [];
	}
};

const setSharedNotifications = (notifs) => {
	// Limit cookie notifications to prevent exceeding 4KB cookie limits
	const limited = notifs.slice(0, 5);
	setCookie('aurevia_admin_notifications_sync', limited);
};

const getLocalNotifications = () => {
	const stored = localStorage.getItem('aurevia_admin_notifications');
	if (!stored) {
		localStorage.setItem('aurevia_admin_notifications', JSON.stringify(mockAdminNotifications));
		return mockAdminNotifications;
	}
	try {
		return JSON.parse(stored);
	} catch (e) {
		return mockAdminNotifications;
	}
};

const saveLocalNotifications = (notifs) => {
	localStorage.setItem('aurevia_admin_notifications', JSON.stringify(notifs));
};

export const adminNotificationService = {
	async getNotifications() {
		// Simulate networking latency
		await new Promise((resolve) => setTimeout(resolve, 300));
		
		const local = getLocalNotifications();
		const shared = getSharedNotifications();

		// Merge shared cookie notifications with local notifications (by unique ID)
		let merged = [...local];
		
		shared.forEach((sn) => {
			const index = merged.findIndex((mn) => mn.id === sn.id);
			if (index === -1) {
				merged.push(sn);
			} else {
				// Keep the read state of local, or overwrite with shared if newer/updated
				merged[index] = { ...merged[index], ...sn };
			}
		});

		// Sort by createdAt descending
		merged.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
		
		// Update local storage to persist merged list
		saveLocalNotifications(merged);
		
		return merged;
	},

	async markRead(id) {
		const local = getLocalNotifications();
		const updated = local.map((n) => {
			if (n.id === id) {
				return { ...n, isRead: true };
			}
			return n;
		});
		saveLocalNotifications(updated);

		// Also update the shared cookie if the notification exists there
		const shared = getSharedNotifications();
		const updatedShared = shared.map((n) => {
			if (n.id === id) {
				return { ...n, isRead: true };
			}
			return n;
		});
		setSharedNotifications(updatedShared);

		// Dispatch custom sync event
		window.dispatchEvent(new Event('aurevia_admin_notifications_change'));
		return { success: true };
	},

	async markAllRead() {
		const local = getLocalNotifications();
		const updated = local.map((n) => ({ ...n, isRead: true }));
		saveLocalNotifications(updated);

		const shared = getSharedNotifications();
		const updatedShared = shared.map((n) => ({ ...n, isRead: true }));
		setSharedNotifications(updatedShared);

		window.dispatchEvent(new Event('aurevia_admin_notifications_change'));
		return { success: true };
	},

	async clearAll() {
		saveLocalNotifications([]);
		setSharedNotifications([]);

		window.dispatchEvent(new Event('aurevia_admin_notifications_change'));
		return { success: true };
	},

	// Add notification (used locally or for simulation testing)
	async addNotification(notification) {
		const local = getLocalNotifications();
		const newNotif = {
			id: `an_${Date.now()}`,
			isRead: false,
			createdAt: new Date().toISOString(),
			...notification
		};
		local.unshift(newNotif);
		saveLocalNotifications(local);

		// Sync with cookie
		const shared = getSharedNotifications();
		shared.unshift(newNotif);
		setSharedNotifications(shared);

		window.dispatchEvent(new Event('aurevia_admin_notifications_change'));
		return newNotif;
	},

	async markActionTaken(id) {
		const local = getLocalNotifications();
		const updated = local.map((n) => {
			if (n.id === id) {
				return { ...n, actionTaken: true, isRead: true };
			}
			return n;
		});
		saveLocalNotifications(updated);

		const shared = getSharedNotifications();
		const updatedShared = shared.map((n) => {
			if (n.id === id) {
				return { ...n, actionTaken: true, isRead: true };
			}
			return n;
		});
		setSharedNotifications(updatedShared);

		window.dispatchEvent(new Event('aurevia_admin_notifications_change'));
		return { success: true };
	},

	async markActionTakenForUser(userId) {
		const local = getLocalNotifications();
		const updated = local.map((n) => {
			if (n.targetUser?.id?.toString() === userId.toString()) {
				return { ...n, actionTaken: true, isRead: true };
			}
			return n;
		});
		saveLocalNotifications(updated);

		const shared = getSharedNotifications();
		const updatedShared = shared.map((n) => {
			if (n.targetUser?.id?.toString() === userId.toString()) {
				return { ...n, actionTaken: true, isRead: true };
			}
			return n;
		});
		setSharedNotifications(updatedShared);

		window.dispatchEvent(new Event('aurevia_admin_notifications_change'));
		return { success: true };
	},

	deletePostSync(postId) {
		try {
			const raw = getCookie('aurevia_deleted_posts_sync');
			const list = raw ? JSON.parse(raw) : [];
			if (!list.includes(postId.toString())) {
				list.push(postId.toString());
				setCookie('aurevia_deleted_posts_sync', list);
			}
		} catch (e) {
			console.error(e);
		}
	},

	deleteCommentSync(commentId) {
		try {
			const raw = getCookie('aurevia_deleted_comments_sync');
			const list = raw ? JSON.parse(raw) : [];
			if (!list.includes(commentId.toString())) {
				list.push(commentId.toString());
				setCookie('aurevia_deleted_comments_sync', list);
			}
		} catch (e) {
			console.error(e);
		}
	}
};
