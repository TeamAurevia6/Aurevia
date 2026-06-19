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
import { EventProvider } from './context/EventContext';
import EventApprovalPage from './pages/EventApprovalPage';
import EventApprovalDetailsPage from './pages/EventApprovalDetailsPage';
import { Toaster } from 'sonner';


function App() {
	return (
		<UserProvider>
			<AdminNotificationProvider>
				<AdminSettingsProvider>
					<EventProvider>
						<Toaster richColors position="top-right" theme="dark" />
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

							{/* Protected Event Approval Route */}
							<Route
								path="/admin/event-approval"
								element={
									<AdminPrivateRoute>
										<EventApprovalPage />
									</AdminPrivateRoute>
								}
							/>

							{/* Protected Event Approval Details Route */}
							<Route
								path="/admin/event-approval/:id"
								element={
									<AdminPrivateRoute>
										<EventApprovalDetailsPage />
									</AdminPrivateRoute>
								}
							/>

							{/* Redirect helpers */}
							<Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
							<Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
						</Routes>
					</BrowserRouter>
				</EventProvider>
			</AdminSettingsProvider>
		</AdminNotificationProvider>
	</UserProvider>
	);
}

export default App;


