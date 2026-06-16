import { Navigate, useLocation } from 'react-router-dom';

export default function AdminPrivateRoute({ children }) {
	const token = localStorage.getItem('admin_token');
	const location = useLocation();

	if (!token) {
		// Store the redirect route for post-login redirection
		sessionStorage.setItem('adminRedirectAfterLogin', location.pathname + location.search);
		return <Navigate to="/admin/login" replace />;
	}

	return children;
}
