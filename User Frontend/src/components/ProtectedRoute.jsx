import { Navigate } from 'react-router-dom';

export default function ProtectedRoute({ children, allowedRoles }) {
	const token = localStorage.getItem('token');
	const userStr = localStorage.getItem('user');

	if (!token || !userStr) {
		return <Navigate to="/login" replace />;
	}

	let isAuthorized = true;
	let parseError = false;

	try {
		const user = JSON.parse(userStr);
		if (allowedRoles && !allowedRoles.includes(user.role)) {
			isAuthorized = false;
		}
	} catch {
		parseError = true;
	}

	if (parseError) {
		localStorage.removeItem('token');
		localStorage.removeItem('user');
		return <Navigate to="/login" replace />;
	}

	if (!isAuthorized) {
		return <Navigate to="/events" replace />;
	}

	return children;
}
