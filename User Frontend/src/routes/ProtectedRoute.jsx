import { Navigate } from "react-router-dom";
import { getToken, getCurrentUser } from "../services/authService";

export default function ProtectedRoute({ children, allowedRoles }) {
  const token = getToken();
  const user = getCurrentUser();

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/events" replace />;
  }

  return children;
}
