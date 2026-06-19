import { users } from '../data/users';

const getCookie = (name) => {
	const value = `; ${document.cookie}`;
	const parts = value.split(`; ${name}=`);
	if (parts.length === 2) return decodeURIComponent(parts.pop().split(';').shift());
	return null;
};

const getSharedModeration = () => {
	try {
		const raw = getCookie('aurevia_moderation_sync');
		return raw ? JSON.parse(raw) : {};
	} catch (e) {
		return {};
	}
};

export const getToken = () => {
	ensureUsersSeeded();
	const isDemo =
		sessionStorage.getItem('demo_mode') &&
		sessionStorage.getItem('admin_token');
	return isDemo
		? sessionStorage.getItem('demo_token')
		: sessionStorage.getItem('token');
};

export const getUser = () => {
	ensureUsersSeeded();
	const raw = sessionStorage.getItem('user');
	return raw ? JSON.parse(raw) : null;
};

export const isAuthenticated = () => !!getToken();

export const logout = () => {
	sessionStorage.removeItem('token');
	sessionStorage.removeItem('user');
	sessionStorage.removeItem('demo_mode');
	sessionStorage.removeItem('demo_token');
	sessionStorage.removeItem('demo_user');
};

// const API_URL = '/api/auth';

export const ensureUsersSeeded = () => {
	let stored = sessionStorage.getItem('alumni_student_users');
	let cachedUsers = [];
	if (!stored) {
		const combined = users.map((mu) => {
			// Set correct passwords for the specific credentials mentioned in the mock database
			let password = 'password123';
			if (mu.id === 'u_student_1') password = 'student123';
			if (mu.id === 'u_alumni_1') password = 'alumni123';
			if (mu.id === '101' || mu.id === '1') password = 'alumni123';
			if (mu.id === '201' || mu.id === '2') password = 'student123';

			return {
				id: mu.id,
				name: mu.name,
				role: mu.role.charAt(0).toUpperCase() + mu.role.slice(1),
				email: mu.email || `${mu.id}@university.edu`,
				password: password,
				uniqueId: mu.uniqueId || (mu.role === 'student' ? 'STU-2024-999' : 'ALU-2019-999'),
				status: mu.isOnline ? 'online' : 'offline',
				warningCount: 0,
				suspendedUntil: null,
				blockedUntil: null,
				isBanned: false,
				reportCount: 0,
				batch: mu.batch || (mu.role === 'student' ? '2022-2026' : '2015-2019'),
			};
		});
		sessionStorage.setItem('alumni_student_users', JSON.stringify(combined));
		cachedUsers = combined;
	} else {
		try {
			cachedUsers = JSON.parse(stored);
		} catch (_e) {
			cachedUsers = [];
		}
		let modified = false;
		users.forEach((mu) => {
			if (!cachedUsers.some((u) => u.id.toString() === mu.id.toString() || u.email === mu.email)) {
				let password = 'password123';
				if (mu.id === 'u_student_1') password = 'student123';
				if (mu.id === 'u_alumni_1') password = 'alumni123';
				if (mu.id === '101' || mu.id === '1') password = 'alumni123';
				if (mu.id === '201' || mu.id === '2') password = 'student123';

				cachedUsers.push({
					id: mu.id,
					name: mu.name,
					role: mu.role.charAt(0).toUpperCase() + mu.role.slice(1),
					email: mu.email || `${mu.id}@university.edu`,
					password: password,
					uniqueId: mu.uniqueId || (mu.role === 'student' ? 'STU-2024-999' : 'ALU-2019-999'),
					status: mu.isOnline ? 'online' : 'offline',
					warningCount: 0,
					suspendedUntil: null,
					blockedUntil: null,
					isBanned: false,
					reportCount: 0,
					batch: mu.batch || (mu.role === 'student' ? '2022-2026' : '2015-2019'),
				});
				modified = true;
			}
		});
		if (modified) {
			sessionStorage.setItem('alumni_student_users', JSON.stringify(cachedUsers));
		}
	}

	// Merge cookie-synced uploaded users
	try {
		const uploadedRaw = getCookie('aurevia_uploaded_users_sync');
		if (uploadedRaw) {
			const uploadedUsers = JSON.parse(uploadedRaw);
			let modifiedCookie = false;
			uploadedUsers.forEach((uu) => {
				if (!cachedUsers.some((u) => u.id.toString() === uu.id.toString() || u.email.toLowerCase() === uu.email.toLowerCase())) {
					cachedUsers.push({
						id: uu.id,
						name: uu.name,
						role: uu.role.charAt(0).toUpperCase() + uu.role.slice(1),
						email: uu.email,
						password: uu.password || 'password123',
						uniqueId: uu.uniqueId,
						status: 'offline',
						warningCount: 0,
						suspendedUntil: null,
						blockedUntil: null,
						isBanned: false,
						reportCount: 0,
						batch: uu.batch,
					});
					modifiedCookie = true;
				}
			});
			if (modifiedCookie) {
				sessionStorage.setItem('alumni_student_users', JSON.stringify(cachedUsers));
			}
		}
	} catch (e) {
		console.error("Failed to parse uploaded users sync in authService:", e);
	}
};

// Mocking the backend for demo purposes
const mockLogin = async (identifier, password) => {
	ensureUsersSeeded();
	return new Promise((resolve, reject) => {
		setTimeout(() => {
			// Check database in sessionStorage first
			const dbUsers = JSON.parse(
				sessionStorage.getItem('alumni_student_users') || '[]',
			);
			const matchedUser = dbUsers.find(
				(u) => u.email === identifier || u.uniqueId === identifier,
			);

			if (matchedUser) {
				if (matchedUser.password === password) {
					resolve({
						data: {
							success: true,
							token: `mock-jwt-${matchedUser.role.toLowerCase()}-${matchedUser.id}`,
							user: {
								id: matchedUser.id,
								name: matchedUser.name,
								role: matchedUser.role.toLowerCase(),
								status: matchedUser.status || 'active',
								avatar:
									matchedUser.avatar ||
									`https://i.pravatar.cc/150?u=${encodeURIComponent(matchedUser.email)}`,
								hasAcceptedTerms:
									matchedUser.hasAcceptedTerms || false,
								firstLoginAt: matchedUser.firstLoginAt || null,
							},
						},
					});
				} else {
					reject({
						response: { data: { message: 'Invalid password' } },
					});
				}
				return;
			}

			if (password === 'password123') {
				// Student (John Student)
				if (
					identifier === 'student@aurevia.com' ||
					identifier === 'student123' ||
					identifier === 'STU-2024-001'
				) {
					resolve({
						data: {
							success: true,
							token: 'mock-jwt-student',
							user: {
								id: 2,
								name: 'John Student',
								role: 'student',
								status: 'active',
								avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&h=150&fit=crop',
								hasAcceptedTerms: false,
								firstLoginAt: null,
							},
						},
					});
				}
				// Alumni (Sarah Jenkins)
				else if (
					identifier === 'alumni@aurevia.com' ||
					identifier === 'alumni123' ||
					identifier === 'ALU-2019-042'
				) {
					resolve({
						data: {
							success: true,
							token: 'mock-jwt-alumni',
							user: {
								id: 1,
								name: 'Sarah Jenkins',
								role: 'alumni',
								status: 'active',
								avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop',
								hasAcceptedTerms: false,
								firstLoginAt: null,
							},
						},
					});
				} else {
					reject({
						response: { data: { message: 'Invalid credentials' } },
					});
				}
			} else {
				reject({ response: { data: { message: 'Invalid password' } } });
			}
		}, 1000);
	});
};

export const login = async (identifier, password) => {
	sessionStorage.removeItem('demo_mode');
	sessionStorage.removeItem('demo_token');
	sessionStorage.removeItem('demo_user');
	sessionStorage.removeItem('demo_mode');
	let isMaintenance = false;
	try {
		const cookieVal = getCookie('aurevia_maintenance_mode');
		isMaintenance = cookieVal ? JSON.parse(cookieVal) : false;
	} catch (e) {}

	if (isMaintenance) {
		throw {
			response: {
				data: {
					message:
						'Platform is currently under maintenance. Please try again later.',
				},
			},
		};
	}

	const response = await mockLogin(identifier, password);
	if (response.data.token) {
		const user = response.data.user;

		// Sync with shared moderation cookie
		const sharedMod = getSharedModeration();
		const userMod = sharedMod[user.id.toString()];
		
		const mergedUser = {
			warningCount: 0,
			suspendedUntil: null,
			blockedUntil: null,
			isBanned: false,
			isDeleted: false,
			...user,
			...userMod
		};

		if (mergedUser.isDeleted) {
			throw {
				response: {
					data: {
						message: 'Your account no longer exists. Please contact support if this is a mistake.'
					}
				}
			};
		}

		if (mergedUser.isBanned) {
			throw {
				response: {
					data: {
						message: 'You are permanently banned from Aurevia.'
					}
				}
			};
		}

		if (mergedUser.blockedUntil && new Date(mergedUser.blockedUntil) > new Date()) {
			const dateStr = new Date(mergedUser.blockedUntil).toLocaleDateString();
			throw {
				response: {
					data: {
						message: `You are temporarily blocked. You can access your account after ${dateStr}.`
					}
				}
			};
		}

		sessionStorage.setItem('token', response.data.token);
		sessionStorage.setItem('user', JSON.stringify(mergedUser));
	}
	return response.data;
};

export const getCurrentUser = () => {
	ensureUsersSeeded();
	const isDemo =
		sessionStorage.getItem('demo_mode') &&
		sessionStorage.getItem('admin_token');
	const userStr = isDemo
		? sessionStorage.getItem('demo_user')
		: sessionStorage.getItem('user');
	if (!userStr) return null;
	const user = JSON.parse(userStr);

	// Sync with shared moderation cookie
	const sharedMod = getSharedModeration();
	const userMod = sharedMod[user.id.toString()];
	if (userMod) {
		return { ...user, ...userMod };
	}
	return user;
};

export const updateCurrentUser = (updates) => {
  const user = getCurrentUser();
  if (user) {
    const updatedUser = { ...user, ...updates };
    const isDemo = sessionStorage.getItem('demo_mode') && sessionStorage.getItem('admin_token');
    if (isDemo) {
      sessionStorage.setItem('demo_user', JSON.stringify(updatedUser));
    } else {
      sessionStorage.setItem('user', JSON.stringify(updatedUser));
    }
    return updatedUser;
  }
  return null;
};
