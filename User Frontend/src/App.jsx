import { useState, useEffect, useLayoutEffect } from "react";
import { getToken, getUser } from './services/authService';
import { HelpdeskProvider } from './context/HelpdeskContext';
import HelpdeskWidget from './components/helpdesk/HelpdeskWidget';
import { createBrowserRouter, RouterProvider, Route, createRoutesFromElements, Outlet } from "react-router-dom";

function AuthAwareHelpdesk() {
	const [show, setShow] = useState(false);

	useEffect(() => {
		const check = () => {
			const token = getToken();
			const user = getUser();
			const path = window.location.pathname;

			const isPublic =
				path === '/' || path === '/login' || path === '/admin/login';

			const isAdmin = path.startsWith('/admin');

			setShow(!!token && !!user && !isPublic && !isAdmin);
		};

		check();

		window.addEventListener('popstate', check);

		const origPush = history.pushState.bind(history);
		const origReplace = history.replaceState.bind(history);

		history.pushState = (...args) => {
			origPush(...args);
			check();
		};

		history.replaceState = (...args) => {
			origReplace(...args);
			check();
		};

		return () => {
			window.removeEventListener('popstate', check);
			history.pushState = origPush;
			history.replaceState = origReplace;
		};
	}, []);

	if (!show) return null;

	return (
		<HelpdeskProvider>
			<HelpdeskWidget />
		</HelpdeskProvider>
	);
}

function ScrollToTopLayout() {
  useLayoutEffect(() => {
    const savedPosition = sessionStorage.getItem("scrollPosition");

    if (savedPosition) {
      window.scrollTo(0, Number(savedPosition));

      setTimeout(() => {
        window.scrollTo({
          top: 0,
          behavior: "smooth",
        });
      }, 100);
    }
  }, []);

  useEffect(() => {
    const handleBeforeUnload = () => {
      sessionStorage.setItem("scrollPosition", window.scrollY.toString());
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, []);

  return <Outlet />;
}
import { Toaster } from 'sonner';
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import Dashboard from "./pages/Dashboard";
import SearchPage from "./pages/SearchPage";
import EventPage from "./pages/EventPage";
import EventDetailsPage from "./pages/EventDetailsPage";
import CreateEventPage from "./pages/CreateEventPage";
import MyEventsPage from "./pages/MyEventsPage";
import CreatePostPage from "./pages/CreatePostPage";
import NotificationPage from "./pages/NotificationPage";
import ChatPage from "./pages/ChatPage";
import ProfilePage from "./pages/ProfilePage";
import ProfilePostsPage from "./pages/ProfilePostsPage";
import SavedPostsPage from "./pages/SavedPostsPage";
import SettingsPage from "./pages/SettingsPage";

import { EventProvider } from "./context/EventContext";
import ProtectedRoute from "./routes/ProtectedRoute";
import PublicRoute from "./routes/PublicRoute";

const router = createBrowserRouter(
  createRoutesFromElements(
    <Route element={<ScrollToTopLayout />}>
      {/* Public Routes */}
      <Route
        path="/"
        element={
          <PublicRoute>
            <LandingPage />
          </PublicRoute>
        }
      />
      <Route
        path="/login"
        element={
          <PublicRoute>
            <LoginPage />
          </PublicRoute>
        }
      />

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
        path="/search"
        element={
          <ProtectedRoute>
            <SearchPage />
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
      <Route
        path="/profile/:id"
        element={
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile/:id/posts"
        element={
          <ProtectedRoute>
            <ProfilePostsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile/saved"
        element={
          <ProtectedRoute>
            <SavedPostsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/chats"
        element={
          <ProtectedRoute>
            <ChatPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/chat"
        element={
          <ProtectedRoute>
            <ChatPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/notifications"
        element={
          <ProtectedRoute>
            <NotificationPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/settings"
        element={
          <ProtectedRoute>
            <SettingsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/create-post"
        element={
          <ProtectedRoute>
            <CreatePostPage />
          </ProtectedRoute>
        }
      />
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
      <Route
        path="*"
        element={
          <PublicRoute>
            <LandingPage />
          </PublicRoute>
        }
      />
    </Route>
  )
);

export default function App() {
  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
  }, []);

  return (
    <EventProvider>
      <RouterProvider router={router} />
      <AuthAwareHelpdesk />
      <Toaster richColors position="top-right" />
    </EventProvider>
  );
}
