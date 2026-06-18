import { createContext, useContext, useState, useEffect } from 'react';
import { mockUsers } from '../mock/mockUsers';
import { roleChangeService } from '../services/roleChangeService';
import { toast } from 'sonner';

const UserContext = createContext(null);

export const useUser = () => {
	const context = useContext(UserContext);
	if (!context) {
		throw new Error('useUser must be used within a UserProvider');
	}
	return context;
};

// Cookie helpers for cross-frontend role synchronization
const getCookie = (name) => {
	const value = `; ${document.cookie}`;
	const parts = value.split(`; ${name}=`);
	if (parts.length === 2) return decodeURIComponent(parts.pop().split(';').shift());
	return null;
};

const setCookie = (name, value) => {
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

export const UserProvider = ({ children }) => {
	const [users, setUsers] = useState([]);
	const [outgoingBatches, setOutgoingBatches] = useState([]);
	const [departments, setDepartments] = useState([]);
	const [selectedDepartment, setSelectedDepartment] = useState(null);
	const [conversionStatus, setConversionStatus] = useState({}); // maps "Batch-Dept" to status e.g. "2022-2026-Computer Science": "completed"
	const [loading, setLoading] = useState(false);

	// Fetch users from storage with cookie synchronization
	const fetchUsers = () => {
		let localUsers = [];
		const stored = localStorage.getItem('aurevia_admin_users');
		if (!stored) {
			localStorage.setItem('aurevia_admin_users', JSON.stringify(mockUsers));
			localUsers = [...mockUsers];
		} else {
			try {
				localUsers = JSON.parse(stored);
			} catch (e) {
				localUsers = [...mockUsers];
			}
		}

		// Apply cookies-synced updates
		const sharedMod = getSharedModeration();
		const merged = localUsers.map((u) => {
			const mod = sharedMod[u.id.toString()];
			if (mod) {
				return { ...u, ...mod };
			}
			return u;
		});

		setUsers(merged);
		return merged;
	};

	// Initialize users on mount
	useEffect(() => {
		fetchUsers();

		const handleSyncChange = () => {
			fetchUsers();
		};

		// Listen to user/moderation change events
		window.addEventListener('aurevia_moderation_change', handleSyncChange);
		return () => {
			window.removeEventListener('aurevia_moderation_change', handleSyncChange);
		};
	}, []);

	// Dynamically scan and calculate outgoing batches
	const getOutgoingBatches = async () => {
		setLoading(true);
		try {
			// Always work with freshly sync'd storage data
			const currentUsers = fetchUsers();
			const result = await roleChangeService.getOutgoingBatches(currentUsers);
			setOutgoingBatches(result);
		} catch (error) {
			console.error('Failed to get outgoing batches:', error);
			toast.error('Failed to load outgoing batches.');
		} finally {
			setLoading(false);
		}
	};

	// Fetch departments and student counts for a batch
	const getDepartmentsForBatch = async (batchName) => {
		setLoading(true);
		try {
			const currentUsers = fetchUsers();
			const result = await roleChangeService.getDepartments(currentUsers, batchName);
			setDepartments(result);
		} catch (error) {
			console.error('Failed to get departments:', error);
			toast.error('Failed to load departments grid.');
		} finally {
			setLoading(false);
		}
	};

	// Convert a specific department within a batch to Alumni
	const convertDepartment = async (batchName, departmentName) => {
		setLoading(true);
		const statusKey = `${batchName}-${departmentName}`;
		
		// Set conversion in-progress status
		setConversionStatus((prev) => ({
			...prev,
			[statusKey]: 'converting',
		}));

		try {
			const currentUsers = fetchUsers();

			// 1. Calculate matching students for cookie synchronization
			const targetStudents = currentUsers.filter(
				(u) =>
					u.batch === batchName &&
					(u.department || 'General') === departmentName &&
					u.role?.toLowerCase() === 'student'
			);

			if (targetStudents.length === 0) {
				throw new Error('No students found for conversion in this department.');
			}

			// 2. Perform mock conversion
			const updatedUsers = await roleChangeService.convertDepartment(
				currentUsers,
				batchName,
				departmentName
			);

			// 3. Write to LocalStorage
			localStorage.setItem('aurevia_admin_users', JSON.stringify(updatedUsers));
			setUsers(updatedUsers);

			// 4. Update the shared sync cookie so User Frontend gets instantaneous update
			const sharedMod = getSharedModeration();
			targetStudents.forEach((stu) => {
				sharedMod[stu.id.toString()] = {
					...(sharedMod[stu.id.toString()] || {}),
					role: 'alumni',
				};
			});
			setCookie('aurevia_moderation_sync', sharedMod);

			// 5. Update UI status to completed
			setConversionStatus((prev) => ({
				...prev,
				[statusKey]: 'completed',
			}));

			toast.success(`Converted ${targetStudents.length} students into Alumni successfully!`);

			// 6. Broadcast event so other contexts (like ModerationContext) refresh
			window.dispatchEvent(new Event('aurevia_moderation_change'));

			// Refresh batch/department lists
			await getDepartmentsForBatch(batchName);
			await getOutgoingBatches();

			return true;
		} catch (error) {
			console.error('Failed to convert department roles:', error);
			toast.error(error.message || 'Failed to complete role conversion.');
			
			setConversionStatus((prev) => ({
				...prev,
				[statusKey]: 'failed',
			}));
			
			return false;
		} finally {
			setLoading(false);
		}
	};

	const value = {
		users,
		outgoingBatches,
		departments,
		selectedDepartment,
		setSelectedDepartment,
		conversionStatus,
		loading,
		fetchUsers,
		getOutgoingBatches,
		getDepartmentsForBatch,
		convertDepartment,
	};

	return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
};
