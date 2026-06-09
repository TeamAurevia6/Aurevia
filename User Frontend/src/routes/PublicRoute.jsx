import { Navigate } from "react-router-dom";
import { getToken, getCurrentUser } from "../services/authService";

export default function PublicRoute({ children }) {
	const token = getToken();
	const user = getCurrentUser();

	if (token && user) {
		return <Navigate to="/dashboard" replace />;
	}

	return children;
}
