import { users } from '../data/users';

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
	} else {
		let cachedUsers = JSON.parse(stored);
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
	const settings = JSON.parse(
		sessionStorage.getItem('system_settings') || '{"maintenanceMode":false}',
	);
	if (settings.maintenanceMode) {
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

		// Look up user status in the shared db
		const dbUsers = JSON.parse(
			sessionStorage.getItem('alumni_student_users') || '[]',
		);
		const dbUser = dbUsers.find((u) => u.id === user.id);

		if (dbUser) {
			const now = new Date();
			let changed = false;
			if (
				dbUser.suspendedUntil &&
				new Date(dbUser.suspendedUntil) <= now
			) {
				dbUser.suspendedUntil = null;
				changed = true;
			}
			if (dbUser.blockedUntil && new Date(dbUser.blockedUntil) <= now) {
				dbUser.blockedUntil = null;
				changed = true;
			}
			if (changed) {
				const updatedUsers = dbUsers.map((u) =>
					u.id === dbUser.id ? dbUser : u,
				);
				sessionStorage.setItem(
					'alumni_student_users',
					JSON.stringify(updatedUsers),
				);
			}

			if (dbUser.isBanned) {
				throw {
					response: {
						data: {
							message:
								'You are permanently banned from the platform due to repeated violations of platform policies.',
						},
					},
				};
			}

			if (dbUser.blockedUntil && new Date(dbUser.blockedUntil) > now) {
				const dateStr = new Date(
					dbUser.blockedUntil,
				).toLocaleDateString();
				throw {
					response: {
						data: {
							message: `You can't login. You are temporarily blocked. You can access your account after ${dateStr}.`,
						},
					},
				};
			}

			// Update user session with dynamic moderation status
			user.warningCount = dbUser.warningCount || 0;
			user.suspendedUntil = dbUser.suspendedUntil;
			user.blockedUntil = dbUser.blockedUntil;
			user.isBanned = dbUser.isBanned;
		}

		sessionStorage.setItem('token', response.data.token);
		sessionStorage.setItem('user', JSON.stringify(user));
		sessionStorage.setItem('token', response.data.token);
		sessionStorage.setItem('user', JSON.stringify(user));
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
	return userStr ? JSON.parse(userStr) : null;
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
