import { createContext, useContext, useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { adminUserService } from '../services/adminUserService';
import { useAdminNotifications } from './AdminNotificationContext';
import { toast } from 'sonner';

const ModerationContext = createContext(null);

export const useModeration = () => {
	const context = useContext(ModerationContext);
	if (!context) {
		throw new Error('useModeration must be used within a ModerationProvider');
	}
	return context;
};

export const ModerationProvider = ({ children }) => {
	const [users, setUsers] = useState([]);
	const [filteredUsers, setFilteredUsers] = useState([]);
	const [selectedUser, setSelectedUser] = useState(null);
	const [moderationAction, setModerationAction] = useState(""); // "warning", "suspend", "block", "ban", "delete"
	const [searchQuery, setSearchQuery] = useState("");
	const [selectedRole, setSelectedRole] = useState("all");
	const [selectedBatch, setSelectedBatch] = useState("all");
	const [loading, setLoading] = useState(false);

	// Retrieve notificationId from location search parameters
	const location = useLocation();
	const queryParams = new URLSearchParams(location.search);
	const notificationId = queryParams.get('notificationId');
	const { markActionTaken } = useAdminNotifications();

	// Modals open states
	const [isSuspendOpen, setIsSuspendOpen] = useState(false);
	const [isBlockOpen, setIsBlockOpen] = useState(false);
	const [isBanOpen, setIsBanOpen] = useState(false);
	const [isDeleteOpen, setIsDeleteOpen] = useState(false);
	const [isWarningOpen, setIsWarningOpen] = useState(false);

	const fetchUsers = async () => {
		setLoading(true);
		try {
			const data = await adminUserService.getUsers();
			setUsers(data);
		} catch (error) {
			console.error("Failed to load users:", error);
			toast.error("Failed to load users list.");
		} finally {
			setLoading(false);
		}
	};

	// Reload users when cookie updates cross-tab
	useEffect(() => {
		fetchUsers();
		const handleModChange = () => {
			fetchUsers();
		};
		window.addEventListener('aurevia_moderation_change', handleModChange);
		return () => {
			window.removeEventListener('aurevia_moderation_change', handleModChange);
		};
	}, []);

	// Filter users instantly on the frontend
	useEffect(() => {
		let result = [...users];

		if (searchQuery.trim()) {
			const query = searchQuery.toLowerCase();
			result = result.filter(
				(u) =>
					u.name.toLowerCase().includes(query) ||
					u.email.toLowerCase().includes(query) ||
					(u.department && u.department.toLowerCase().includes(query)) ||
					(u.batch && u.batch.toLowerCase().includes(query))
			);
		}

		if (selectedRole !== "all") {
			result = result.filter((u) => u.role === selectedRole);
		}

		if (selectedBatch !== "all") {
			result = result.filter((u) => u.batch === selectedBatch);
		}

		setFilteredUsers(result);
	}, [users, searchQuery, selectedRole, selectedBatch]);

	const handleWarning = async (userId) => {
		try {
			await adminUserService.issueWarning(userId);
			toast.success("Warning issued successfully");
			setIsWarningOpen(false);
			fetchUsers();
			if (notificationId) {
				await markActionTaken(notificationId);
			}
		} catch (error) {
			toast.error("Failed to issue warning");
		}
	};

	const handleSuspend = async (userId, days) => {
		try {
			await adminUserService.suspendUser(userId, days);
			toast.success(`User suspended successfully for ${days} days`);
			setIsSuspendOpen(false);
			fetchUsers();
			if (notificationId) {
				await markActionTaken(notificationId);
			}
		} catch (error) {
			toast.error("Failed to suspend user");
		}
	};

	const handleBlock = async (userId, days) => {
		try {
			await adminUserService.blockUser(userId, days);
			toast.success(`User blocked successfully for ${days} days`);
			setIsBlockOpen(false);
			fetchUsers();
			if (notificationId) {
				await markActionTaken(notificationId);
			}
		} catch (error) {
			toast.error("Failed to block user");
		}
	};

	const handleBan = async (userId) => {
		try {
			await adminUserService.banUser(userId);
			toast.success("User permanently banned");
			setIsBanOpen(false);
			fetchUsers();
			if (notificationId) {
				await markActionTaken(notificationId);
			}
		} catch (error) {
			toast.error("Failed to ban user");
		}
	};

	const handleUnban = async (userId) => {
		try {
			await adminUserService.unbanUser(userId);
			toast.success("User unbanned successfully");
			setIsBanOpen(false);
			fetchUsers();
		} catch (error) {
			toast.error("Failed to unban user");
		}
	};

	const handleDelete = async (userId) => {
		try {
			await adminUserService.deleteUser(userId);
			toast.success("Account deleted permanently");
			setIsDeleteOpen(false);
			fetchUsers();
			if (notificationId) {
				await markActionTaken(notificationId);
			}
		} catch (error) {
			toast.error("Failed to delete account");
		}
	};

	const value = {
		users,
		filteredUsers,
		selectedUser,
		setSelectedUser,
		moderationAction,
		setModerationAction,
		searchQuery,
		setSearchQuery,
		selectedRole,
		setSelectedRole,
		selectedBatch,
		setSelectedBatch,
		loading,
		fetchUsers,
		
		isSuspendOpen,
		setIsSuspendOpen,
		isBlockOpen,
		setIsBlockOpen,
		isBanOpen,
		setIsBanOpen,
		isDeleteOpen,
		setIsDeleteOpen,
		isWarningOpen,
		setIsWarningOpen,

		handleWarning,
		handleSuspend,
		handleBlock,
		handleBan,
		handleUnban,
		handleDelete,
	};

	return (
		<ModerationContext.Provider value={value}>
			{children}
		</ModerationContext.Provider>
	);
};
