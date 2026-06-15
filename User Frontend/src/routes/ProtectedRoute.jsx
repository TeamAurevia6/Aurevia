import { Navigate, useLocation } from "react-router-dom";
import { getToken, getCurrentUser } from "../services/authService";

export default function ProtectedRoute({ children, allowedRoles }) {
  const token = getToken();
  const user = getCurrentUser();
  const location = useLocation();

  if (!token || !user) {
    sessionStorage.setItem("redirectAfterLogin", location.pathname + location.search);
    return <Navigate to="/login" replace state={{ redirectAfterLogin: location.pathname + location.search }} />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/events" replace />;
  }

  return children;
}
