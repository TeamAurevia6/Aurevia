import express from 'express';
import auth from '../middlewares/auth.js';
import {
	registerAdmin,
	loginAdmin,
	getStats,
	getActiveUsers,
	issueWarning,
	suspendUser,
	blockUser,
	banUser,
	unbanUser,
	deleteUser,
	getOutgoingBatches,
	getDepartmentsInBatch,
	convertDepartmentRole,
	uploadUsers,
	getAdminSettings,
	changeAdminPassword,
	setMaintenanceMode,
	getAdminEvents,
	getAdminPendingEvents,
	approveEvent,
	rejectEvent,
	getAdminNotifications,
	markAdminNotificationRead,
	markAllAdminNotificationsRead,
	clearAllAdminNotifications,
	markAdminActionTaken,
} from '../controllers/adminController.js';

const router = express.Router();

// Auth Endpoints
router.post('/register', registerAdmin);
router.post('/login', loginAdmin);

// Dashboard Overview Endpoints
router.get('/stats', auth, getStats);
router.get('/active-users', auth, getActiveUsers);

// Event Approval Moderation
router.get('/events', auth, getAdminEvents);
router.get('/events/pending', auth, getAdminPendingEvents);
router.patch('/events/:id/approve', auth, approveEvent);
router.patch('/events/:id/reject', auth, rejectEvent);

// Outgoing Batches Role Conversions
router.get('/users/outgoing-batches', auth, getOutgoingBatches);
router.get(
	'/users/outgoing-batches/:batch/departments',
	auth,
	getDepartmentsInBatch,
);
router.patch('/users/convert-role', auth, convertDepartmentRole);

// Bulk Upload Endpoint
router.post('/users/upload', auth, uploadUsers);

// Moderation Actions Endpoints
router.patch('/users/:userId/warning', auth, issueWarning);
router.patch('/users/:userId/suspend', auth, suspendUser);
router.patch('/users/:userId/block', auth, blockUser);
router.patch('/users/:userId/ban', auth, banUser);
router.patch('/users/:userId/unban', auth, unbanUser);
router.delete('/users/:userId', auth, deleteUser);

// Admin Settings & Maintenance Configuration
router.get('/settings', auth, getAdminSettings);
router.patch('/settings/password', auth, changeAdminPassword);
router.patch('/settings/maintenance', auth, setMaintenanceMode);

// Admin Notifications API endpoints
router.get('/notifications', auth, getAdminNotifications);
router.patch('/notifications/read-all', auth, markAllAdminNotificationsRead);
router.delete('/notifications/clear-all', auth, clearAllAdminNotifications);
router.patch('/notifications/:id/read', auth, markAdminNotificationRead);
router.patch('/notifications/:id/action-taken', auth, markAdminActionTaken);

export default router;
