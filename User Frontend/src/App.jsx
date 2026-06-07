import { Routes, Route } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import Dashboard from "./pages/Dashboard";
import EventPage from "./pages/EventPage";
import EventDetailsPage from "./pages/EventDetailsPage";
import CreateEventPage from "./pages/CreateEventPage";
import MyEventsPage from "./pages/MyEventsPage";
// import ProfilePage from "./pages/ProfilePage";
// import ChatPage from "./pages/ChatPage";
// import NotificationPage from "./pages/NotificationPage";

import ProtectedRoute from "./components/ProtectedRoute";
import { EventProvider } from "./context/EventContext";

export default function App() {
  return (
    <EventProvider>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />

        {/* Protected General Routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/events"
          element={
            <ProtectedRoute>
              <EventPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/events/:id"
          element={
            <ProtectedRoute>
              <EventDetailsPage />
            </ProtectedRoute>
          }
        />
        {/* <Route
					path="/profile/:id"
					element={
						<ProtectedRoute>
							<ProfilePage />
						</ProtectedRoute>
					}
				/> */}
        {/* <Route
					path="/chats"
					element={
						<ProtectedRoute>
							<ChatPage />
						</ProtectedRoute>
					}
				/> */}
        {/* <Route
					path="/notifications"
					element={
						<ProtectedRoute>
							<NotificationPage />
						</ProtectedRoute>
					}
				/> */}

        {/* Protected Alumni-Only Routes */}
        <Route
          path="/create-event"
          element={
            <ProtectedRoute allowedRoles={["alumni"]}>
              <CreateEventPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/events/my"
          element={
            <ProtectedRoute allowedRoles={["alumni"]}>
              <MyEventsPage />
            </ProtectedRoute>
          }
        />

        {/* Catch-all route */}
        <Route path="*" element={<LandingPage />} />
      </Routes>
    </EventProvider>
  );
}
