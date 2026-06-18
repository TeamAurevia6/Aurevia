import { Navigate, useLocation } from "react-router-dom";
import {
  getToken,
  getCurrentUser,
  updateCurrentUser,
  logout,
} from "../services/authService";
import { useState, useEffect } from "react";
import axios from "axios";
import TermsModal from "../components/auth/TermsModal";

export default function ProtectedRoute({ children, allowedRoles }) {
  const token = getToken();
  const user = getCurrentUser();
  const location = useLocation();

  if (token && user) {
    if (
      user.isBanned ||
      user.isDeleted ||
      (user.blockedUntil && new Date(user.blockedUntil) > new Date())
    ) {
      logout();
      return <Navigate to="/login" replace />;
    }
  }

  const [loading, setLoading] = useState(true);
  const [currentUserState, setCurrentUserState] = useState(user);

  useEffect(() => {
    if (!token || !user) {
      setLoading(false);
      return;
    }

    const fetchUserStatus = async () => {
      try {
        const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";
        const response = await axios.get(`${API_URL}/api/users/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (response.data && response.data.user) {
          const updated = updateCurrentUser({
            hasAcceptedTerms: response.data.user.hasAcceptedTerms,
            firstLoginAt: response.data.user.firstLoginAt,
          });
          setCurrentUserState(updated);
        }
      } catch (error) {
        console.error(
          "Failed to fetch user status from backend, falling back to local state:",
          error,
        );
      } finally {
        setLoading(false);
      }
    };

    fetchUserStatus();
  }, [token]);

  if (!token || !user) {
    sessionStorage.setItem(
      "redirectAfterLogin",
      location.pathname + location.search,
    );
    return (
      <Navigate
        to="/login"
        replace
        state={{ redirectAfterLogin: location.pathname + location.search }}
      />
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (currentUserState && !currentUserState.hasAcceptedTerms) {
    const handleAcceptSuccess = (updatedUser) => {
      setCurrentUserState(updatedUser);
    };
    return <TermsModal onAccept={handleAcceptSuccess} />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/events" replace />;
  }

  return children;
}
