import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import UserManagementPage from './pages/UserManagementPage';
import RoleChangePage from './pages/RoleChangePage';
import AdminNotificationPage from './pages/AdminNotificationPage';
import AdminUserProfilePage from './pages/AdminUserProfilePage';
import SettingsPage from './pages/SettingsPage';
import AdminPrivateRoute from './routes/AdminPrivateRoute';
import { UserProvider } from './context/UserContext';
import { AdminNotificationProvider } from './context/AdminNotificationContext';
import { AdminSettingsProvider } from './context/AdminSettingsContext';

function App() {
	return (
		<UserProvider>
			<AdminNotificationProvider>
				<AdminSettingsProvider>
					<BrowserRouter>
						<Routes>
							{/* Admin Login Route */}
							<Route path="/admin/login" element={<LoginPage />} />

							{/* Protected Dashboard Route */}
							<Route
								path="/admin/dashboard"
								element={
									<AdminPrivateRoute>
										<DashboardPage />
									</AdminPrivateRoute>
								}
							/>

							{/* Protected User Management Route */}
							<Route
								path="/admin/user-management"
								element={
									<AdminPrivateRoute>
										<UserManagementPage />
									</AdminPrivateRoute>
								}
							/>

							{/* Protected Role Change Route */}
							<Route
								path="/admin/user-management/role-change/:batch"
								element={
									<AdminPrivateRoute>
										<RoleChangePage />
									</AdminPrivateRoute>
								}
							/>

							{/* Protected Notification Center Route */}
							<Route
								path="/admin/notifications"
								element={
									<AdminPrivateRoute>
										<AdminNotificationPage />
									</AdminPrivateRoute>
								}
							/>

							{/* Protected Profile Review Route */}
							<Route
								path="/admin/user/:id"
								element={
									<AdminPrivateRoute>
										<AdminUserProfilePage />
									</AdminPrivateRoute>
								}
							/>

							{/* Protected Settings Route */}
							<Route
								path="/admin/settings"
								element={
									<AdminPrivateRoute>
										<SettingsPage />
									</AdminPrivateRoute>
								}
							/>

							{/* Event Approval Redirect mapping to dashboard tab */}
							<Route
								path="/admin/event-approval"
								element={<Navigate to="/admin/dashboard" state={{ activeTab: 'events' }} replace />}
							/>

							{/* Redirect helpers */}
							<Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
							<Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
						</Routes>
					</BrowserRouter>
				</AdminSettingsProvider>
			</AdminNotificationProvider>
		</UserProvider>
	);
}

export default App;


