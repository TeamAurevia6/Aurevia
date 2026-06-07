/**
 * Auth Service — helpers for JWT-based authentication
 */

export const getToken = () => localStorage.getItem('token');

export const getUser = () => {
	try {
		const raw = localStorage.getItem('user');
		return raw ? JSON.parse(raw) : null;
	} catch {
		return null;
	}
};

export const isAuthenticated = () => !!getToken();

export const logout = () => {
	localStorage.removeItem('token');
	localStorage.removeItem('user');
};

// const API_URL = '/api/auth';

export const ensureUsersSeeded = () => {
  let stored = localStorage.getItem('alumni_student_users');
  if (!stored) {
    const specialUsers = [
      { id: 1, name: 'Sarah Jenkins', role: 'Alumni', batch: '2015-2019', status: 'online', email: 'alumni@university.edu', password: 'password123', uniqueId: 'ALU-2019-042', warningCount: 0, suspendedUntil: null, blockedUntil: null, isBanned: false, reportCount: 0 },
      { id: 2, name: 'John Student', role: 'Student', batch: '2020-2024', status: 'online', email: 'student@university.edu', password: 'password123', uniqueId: 'STU-2024-001', warningCount: 0, suspendedUntil: null, blockedUntil: null, isBanned: false, reportCount: 0 },
      { id: 101, name: 'Sarah Jenkins', role: 'Alumni', batch: '2015-2019', status: 'online', email: 'alumni@university.edu', password: 'password123', uniqueId: 'ALU-2019-042', warningCount: 0, suspendedUntil: null, blockedUntil: null, isBanned: false, reportCount: 0 },
      { id: 102, name: 'Elena Rodriguez', role: 'Alumni', batch: '2019-2023', status: 'offline', email: 'elena@university.edu', password: 'password123', warningCount: 0, suspendedUntil: null, blockedUntil: null, isBanned: false, reportCount: 0 },
      { id: 103, name: 'David Chen', role: 'Alumni', batch: '2021-2025', status: 'online', email: 'david@university.edu', password: 'password123', warningCount: 0, suspendedUntil: null, blockedUntil: null, isBanned: false, reportCount: 3 },
      { id: 104, name: 'Marcus Thorne', role: 'Alumni', batch: '2015-2019', status: 'online', email: 'marcus@university.edu', password: 'password123', warningCount: 0, suspendedUntil: null, blockedUntil: null, isBanned: false, reportCount: 2 },
      { id: 105, name: 'Aisha Khan', role: 'Alumni', batch: '2012-2016', status: 'offline', email: 'aisha@university.edu', password: 'password123', warningCount: 0, suspendedUntil: null, blockedUntil: null, isBanned: false, reportCount: 0 },
      { id: 106, name: 'Alex Rivera', role: 'Student', batch: '2022-2026', status: 'online', email: 'alex@university.edu', password: 'password123', warningCount: 0, suspendedUntil: null, blockedUntil: null, isBanned: false, reportCount: 1 }
    ];
    localStorage.setItem('alumni_student_users', JSON.stringify(specialUsers));
  } else {
    let users = JSON.parse(stored);
    let modified = false;
    users = users.map(u => {
      let updated = false;
      if (!u.password) {
        u.password = 'password123';
        updated = true;
      }
      if (u.id === 2 && !u.uniqueId) {
        u.uniqueId = 'STU-2024-001';
        updated = true;
      }
      if ((u.id === 1 || u.id === 101) && !u.uniqueId) {
        u.uniqueId = 'ALU-2019-042';
        updated = true;
      }
      if (updated) {
        modified = true;
      }
      return u;
    });
    if (modified) {
      localStorage.setItem('alumni_student_users', JSON.stringify(users));
    }
  }
};

// Mocking the backend for demo purposes
const mockLogin = async (identifier, password) => {
  ensureUsersSeeded();
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      // Check database in localStorage first
      const dbUsers = JSON.parse(localStorage.getItem('alumni_student_users') || '[]');
      const matchedUser = dbUsers.find(u => 
        u.email === identifier || u.uniqueId === identifier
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
                avatar: matchedUser.avatar || `https://i.pravatar.cc/150?u=${encodeURIComponent(matchedUser.email)}`,
                hasAcceptedTerms: matchedUser.hasAcceptedTerms || false,
                firstLoginAt: matchedUser.firstLoginAt || null
              }
            }
          });
        } else {
          reject({ response: { data: { message: 'Invalid password' } } });
        }
        return;
      }

      if (password === 'password123') {
        // Student (John Student)
        if (identifier === 'student@university.edu' || identifier === 'STU123' || identifier === 'STU-2024-001') {
          resolve({
            data: {
              success: true,
              token: 'mock-jwt-student',
              user: { 
                id: 2, 
                name: 'John Student', 
                role: 'student', 
                status: 'active',
                avatar: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&h=150&fit=crop",
                hasAcceptedTerms: false,
                firstLoginAt: null
              }
            }
          });
        } 
        // Alumni (Sarah Jenkins)
        else if (identifier === 'alumni@university.edu' || identifier === 'ALU123' || identifier === 'ALU-2019-042') {
          resolve({
            data: {
              success: true,
              token: 'mock-jwt-alumni',
              user: { 
                id: 1, 
                name: 'Sarah Jenkins', 
                role: 'alumni', 
                status: 'active',
                avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop",
                hasAcceptedTerms: false,
                firstLoginAt: null
              }
            }
          });
        } else {
          reject({ response: { data: { message: 'Invalid credentials' } } });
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
  localStorage.removeItem('demo_mode');
  const settings = JSON.parse(localStorage.getItem('system_settings') || '{"maintenanceMode":false}');
  if (settings.maintenanceMode) {
    throw { response: { data: { message: 'Platform is currently under maintenance. Please try again later.' } } };
  }

  const response = await mockLogin(identifier, password);
  if (response.data.token) {
    const user = response.data.user;
    
    // Look up user status in the shared db
    const dbUsers = JSON.parse(localStorage.getItem('alumni_student_users') || '[]');
    const dbUser = dbUsers.find(u => u.id === user.id);
    
    if (dbUser) {
      const now = new Date();
      let changed = false;
      if (dbUser.suspendedUntil && new Date(dbUser.suspendedUntil) <= now) {
        dbUser.suspendedUntil = null;
        changed = true;
      }
      if (dbUser.blockedUntil && new Date(dbUser.blockedUntil) <= now) {
        dbUser.blockedUntil = null;
        changed = true;
      }
      if (changed) {
        const updatedUsers = dbUsers.map(u => u.id === dbUser.id ? dbUser : u);
        localStorage.setItem('alumni_student_users', JSON.stringify(updatedUsers));
      }

      if (dbUser.isBanned) {
        throw { response: { data: { message: 'You are permanently banned from the platform due to repeated violations of platform policies.' } } };
      }
      
      if (dbUser.blockedUntil && new Date(dbUser.blockedUntil) > now) {
        const dateStr = new Date(dbUser.blockedUntil).toLocaleDateString();
        throw { response: { data: { message: `You can't login. You are temporarily blocked. You can access your account after ${dateStr}.` } } };
      }
      
      // Update user session with dynamic moderation status
      user.warningCount = dbUser.warningCount || 0;
      user.suspendedUntil = dbUser.suspendedUntil;
      user.blockedUntil = dbUser.blockedUntil;
      user.isBanned = dbUser.isBanned;
    }
    
    sessionStorage.setItem('token', response.data.token);
    sessionStorage.setItem('user', JSON.stringify(user));
  }
  return response.data;
};

export const logout = () => {
  sessionStorage.removeItem('token');
  sessionStorage.removeItem('user');
  localStorage.removeItem('demo_mode');
  sessionStorage.removeItem('demo_mode');
  sessionStorage.removeItem('demo_token');
  sessionStorage.removeItem('demo_user');
};

export const getCurrentUser = () => {
  if (!localStorage.getItem('alumni_student_users')) {
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('user');
    sessionStorage.removeItem('demo_mode');
    sessionStorage.removeItem('demo_token');
    sessionStorage.removeItem('demo_user');
    return null;
  }
  const isDemo = sessionStorage.getItem('demo_mode') && localStorage.getItem('admin_token');
  const user = isDemo ? sessionStorage.getItem('demo_user') : sessionStorage.getItem('user');
  return user ? JSON.parse(user) : null;
};

export const updateCurrentUser = (updates) => {
  const user = getCurrentUser();
  if (user) {
    const updatedUser = { ...user, ...updates };
    const isDemo = sessionStorage.getItem('demo_mode') && localStorage.getItem('admin_token');
    if (isDemo) {
      sessionStorage.setItem('demo_user', JSON.stringify(updatedUser));
    } else {
      sessionStorage.setItem('user', JSON.stringify(updatedUser));
    }
    return updatedUser;
  }
  return null;
};

export const getToken = () => {
  if (!localStorage.getItem('alumni_student_users')) {
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('user');
    sessionStorage.removeItem('demo_mode');
    sessionStorage.removeItem('demo_token');
    sessionStorage.removeItem('demo_user');
    return null;
  }
  const isDemo = sessionStorage.getItem('demo_mode') && localStorage.getItem('admin_token');
  return isDemo ? sessionStorage.getItem('demo_token') : sessionStorage.getItem('token');
};