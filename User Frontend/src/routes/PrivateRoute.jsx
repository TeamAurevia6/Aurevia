import { Navigate } from 'react-router-dom';
import { isAuthenticated } from '../services/authService';

/**
 * PrivateRoute — protects dashboard routes.
 * Redirects to /login if no JWT token found in localStorage.
 */
export default function PrivateRoute({ children }) {
	if (!isAuthenticated()) {
		return <Navigate to="/login" replace />;
	}
	return children;
}
