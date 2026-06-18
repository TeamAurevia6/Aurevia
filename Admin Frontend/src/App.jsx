import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import UserManagementPage from './pages/UserManagementPage';
import RoleChangePage from './pages/RoleChangePage';
import AdminPrivateRoute from './routes/AdminPrivateRoute';
import { UserProvider } from './context/UserContext';

function App() {
	return (
		<UserProvider>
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

					{/* Redirect helpers */}
					<Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
					<Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
				</Routes>
			</BrowserRouter>
		</UserProvider>
	);
}

export default App;

