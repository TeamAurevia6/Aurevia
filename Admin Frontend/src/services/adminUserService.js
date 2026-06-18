import { mockUsers } from '../mock/mockUsers';

const getCookie = (name) => {
	const value = `; ${document.cookie}`;
	const parts = value.split(`; ${name}=`);
	if (parts.length === 2) return decodeURIComponent(parts.pop().split(';').shift());
	return null;
};

const setCookie = (name, value) => {
	// 365 days expiration
	document.cookie = `${name}=${encodeURIComponent(JSON.stringify(value))}; path=/; max-age=31536000`;
};

const getSharedModeration = () => {
	try {
		const raw = getCookie('aurevia_moderation_sync');
		return raw ? JSON.parse(raw) : {};
	} catch (e) {
		return {};
	}
};

const updateSharedModeration = (userId, updates) => {
	const current = getSharedModeration();
	current[userId] = {
		...(current[userId] || {}),
		...updates,
	};
	setCookie('aurevia_moderation_sync', current);
	// Dispatch a custom event to notify listeners
	window.dispatchEvent(new Event('aurevia_moderation_change'));
};

const getUsersFromStorage = () => {
	const stored = localStorage.getItem('aurevia_admin_users');
	if (!stored) {
		localStorage.setItem('aurevia_admin_users', JSON.stringify(mockUsers));
		return mockUsers;
	}
	try {
		return JSON.parse(stored);
	} catch (e) {
		return mockUsers;
	}
};

const saveUsersToStorage = (users) => {
	localStorage.setItem('aurevia_admin_users', JSON.stringify(users));
};

export const adminUserService = {
	async getUsers() {
		// Simulate network latency
		await new Promise((resolve) => setTimeout(resolve, 300));
		const localUsers = getUsersFromStorage();
		const sharedMod = getSharedModeration();

		return localUsers.map((user) => {
			const mod = sharedMod[user.id.toString()];
			if (mod) {
				return { ...user, ...mod };
			}
			return user;
		});
	},

	async issueWarning(userId) {
		const users = await this.getUsers();
		const index = users.findIndex((u) => u.id.toString() === userId.toString());
		if (index === -1) throw new Error('User not found');

		const currentCount = (users[index].warningCount || 0) + 1;
		updateSharedModeration(userId, { warningCount: currentCount });
		
		const updatedUsers = getUsersFromStorage().map((u) => {
			if (u.id.toString() === userId.toString()) {
				return { ...u, warningCount: currentCount };
			}
			return u;
		});
		saveUsersToStorage(updatedUsers);
		return { success: true };
	},

	async suspendUser(userId, days) {
		const suspensionDate = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
		updateSharedModeration(userId, { suspendedUntil: suspensionDate });
		
		const updatedUsers = getUsersFromStorage().map((u) => {
			if (u.id.toString() === userId.toString()) {
				return { ...u, suspendedUntil: suspensionDate };
			}
			return u;
		});
		saveUsersToStorage(updatedUsers);
		return { success: true };
	},

	async blockUser(userId, days) {
		const blockDate = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
		updateSharedModeration(userId, { blockedUntil: blockDate });
		
		const updatedUsers = getUsersFromStorage().map((u) => {
			if (u.id.toString() === userId.toString()) {
				return { ...u, blockedUntil: blockDate };
			}
			return u;
		});
		saveUsersToStorage(updatedUsers);
		return { success: true };
	},

	async banUser(userId) {
		updateSharedModeration(userId, { isBanned: true });
		
		const updatedUsers = getUsersFromStorage().map((u) => {
			if (u.id.toString() === userId.toString()) {
				return { ...u, isBanned: true };
			}
			return u;
		});
		saveUsersToStorage(updatedUsers);
		return { success: true };
	},

	async unbanUser(userId) {
		updateSharedModeration(userId, { 
			isBanned: false, 
			suspendedUntil: null, 
			blockedUntil: null, 
			warningCount: 0 
		});
		
		const updatedUsers = getUsersFromStorage().map((u) => {
			if (u.id.toString() === userId.toString()) {
				return { 
					...u, 
					isBanned: false, 
					suspendedUntil: null, 
					blockedUntil: null, 
					warningCount: 0 
				};
			}
			return u;
		});
		saveUsersToStorage(updatedUsers);
		return { success: true };
	},

	async deleteUser(userId) {
		updateSharedModeration(userId, { isDeleted: true });
		
		const updatedUsers = getUsersFromStorage().map((u) => {
			if (u.id.toString() === userId.toString()) {
				return { ...u, isDeleted: true };
			}
			return u;
		});
		saveUsersToStorage(updatedUsers);
		return { success: true };
	},
};
