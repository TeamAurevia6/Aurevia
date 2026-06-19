import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { adminSettingsService } from '../services/adminSettingsService';
import { toast } from 'sonner';

const AdminSettingsContext = createContext(null);

export const useAdminSettings = () => {
	const context = useContext(AdminSettingsContext);
	if (!context) {
		throw new Error('useAdminSettings must be used within an AdminSettingsProvider');
	}
	return context;
};

export const AdminSettingsProvider = ({ children }) => {
	const [state, setState] = useState({
		maintenanceMode: false,
		passwordModalOpen: false,
		demoMode: null,
		loading: true,
	});

	// Load settings from local storage and cookie sync
	const loadSettings = useCallback(async () => {
		try {
			setState((prev) => ({ ...prev, loading: true }));
			const settings = await adminSettingsService.getSettings();
			setState((prev) => ({
				...prev,
				maintenanceMode: settings.maintenanceMode,
				loading: false,
			}));
		} catch (error) {
			console.error('Failed to load admin settings:', error);
			setState((prev) => ({ ...prev, loading: false }));
		}
	}, []);

	useEffect(() => {
		loadSettings();
		
		// Event listener for settings synchronization in the current window
		const handleSettingsChange = () => {
			adminSettingsService.getSettings().then((settings) => {
				setState((prev) => ({
					...prev,
					maintenanceMode: settings.maintenanceMode,
				}));
			});
		};

		window.addEventListener('aurevia_settings_change', handleSettingsChange);
		return () => {
			window.removeEventListener('aurevia_settings_change', handleSettingsChange);
		};
	}, [loadSettings]);

	// Open/Close password modal
	const setPasswordModalOpen = (open) => {
		setState((prev) => ({ ...prev, passwordModalOpen: open }));
	};

	// Save new password
	const changePassword = async (currentPassword, newPassword) => {
		try {
			setState((prev) => ({ ...prev, loading: true }));
			
			// Get settings to verify password
			const currentSettings = await adminSettingsService.getSettings();
			if (currentSettings.currentPassword !== currentPassword) {
				throw new Error('Incorrect current password.');
			}
			if (newPassword.length < 8) {
				throw new Error('Password must be at least 8 characters.');
			}
			if (currentPassword === newPassword) {
				throw new Error('New password cannot be the same as your current password.');
			}

			await adminSettingsService.changePassword(newPassword);
			setPasswordModalOpen(false);
			toast.success('Password updated successfully');
			return { success: true };
		} catch (error) {
			toast.error(error.message || 'Failed to update password');
			return { success: false, error: error.message };
		} finally {
			setState((prev) => ({ ...prev, loading: false }));
		}
	};

	// Toggle maintenance mode
	const toggleMaintenance = async () => {
		try {
			setState((prev) => ({ ...prev, loading: true }));
			const newStatus = !state.maintenanceMode;
			await adminSettingsService.setMaintenanceMode(newStatus);
			setState((prev) => ({ ...prev, maintenanceMode: newStatus }));
			toast.success(newStatus ? 'Maintenance mode enabled successfully' : 'Maintenance mode disabled successfully');
		} catch (error) {
			toast.error('Failed to update maintenance mode');
		} finally {
			setState((prev) => ({ ...prev, loading: false }));
		}
	};

	// Set Demo (View) Mode
	const setDemoMode = (mode) => {
		setState((prev) => ({ ...prev, demoMode: mode }));
	};

	const value = {
		maintenanceMode: state.maintenanceMode,
		passwordModalOpen: state.passwordModalOpen,
		demoMode: state.demoMode,
		loading: state.loading,
		setPasswordModalOpen,
		changePassword,
		toggleMaintenance,
		setDemoMode,
	};

	return (
		<AdminSettingsContext.Provider value={value}>
			{children}
		</AdminSettingsContext.Provider>
	);
};
