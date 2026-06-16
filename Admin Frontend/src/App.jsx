import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import AdminPrivateRoute from './routes/AdminPrivateRoute';

function App() {
	return (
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

				{/* Redirect helpers */}
				<Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
				<Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
			</Routes>
		</BrowserRouter>
	);
}

export default App;
