import { useState, useEffect, useLayoutEffect } from "react";
import { getToken, getUser, getCurrentUser } from './services/authService';
import { HelpdeskProvider } from './context/HelpdeskContext';
import HelpdeskWidget from './components/helpdesk/HelpdeskWidget';
import { createBrowserRouter, RouterProvider, Routes, Route, Outlet, useLocation, useParams, useNavigate, Navigate } from "react-router-dom";
import PostSharePage from "./pages/PostSharePage";
import PostDetailsModal from "./components/post/PostDetailsModal";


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
	const [showSuspensionModal, setShowSuspensionModal] = useState(true);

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

	const user = getCurrentUser();
	const isSuspended = user && user.suspendedUntil && new Date(user.suspendedUntil) > new Date();
	const suspensionDate = isSuspended ? new Date(user.suspendedUntil).toLocaleDateString() : '';

	return (
		<div className="relative min-h-screen">
			{isSuspended && showSuspensionModal && (
				<div className="fixed inset-0 z-9999 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-md">
					<div className="relative w-full max-w-md bg-white rounded-3xl border border-gray-200 shadow-2xl p-6 text-center animate-in fade-in zoom-in-95 duration-200">
						<div className="w-16 h-16 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto mb-4 border border-red-200">
							<span className="text-2xl animate-pulse">⚠️</span>
						</div>
						<h3 className="text-xl font-bold text-slate-800 mb-2">Account Suspended</h3>
						<p className="text-sm text-slate-600 mb-6 leading-relaxed">
							Your account has been suspended until <strong className="text-red-600 font-semibold">{suspensionDate}</strong>.
							<br />
							You are currently in <span className="font-semibold text-slate-700">Spectator Mode</span>. You can view posts and profiles, but you cannot create posts, comments, direct messages, sync, or register for events.
						</p>
						<button
							onClick={() => setShowSuspensionModal(false)}
							className="w-full py-3 rounded-2xl bg-linear-to-r from-red-500 to-red-650 hover:from-red-600 hover:to-red-700 text-white font-bold text-sm shadow-lg shadow-red-500/20 active:scale-95 transition-all cursor-pointer"
						>
							I Understand
						</button>
					</div>
				</div>
			)}
			<Outlet />
		</div>
	);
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

function PostDetailsModalWrapper() {
	const { postId } = useParams();
	const navigate = useNavigate();
	return <PostDetailsModal postId={postId} onClose={() => navigate(-1)} />;
}

function NavigateToPosts() {
	const { postId } = useParams();
	return <Navigate to={`/posts/${postId}`} replace />;
}

function AppRoutes() {
	const location = useLocation();
	const state = location.state;
	const background = state?.background;

	return (
		<>
			<Routes location={background || location}>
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

					{/* Redirect old post route format to posts */}
					<Route
						path="/post/:postId"
						element={<NavigateToPosts />}
					/>

					{/* Fallback direct shared post page */}
					<Route
						path="/posts/:postId"
						element={
							<ProtectedRoute>
								<PostSharePage />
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
			</Routes>

			{/* Render the modal overlay if background is present */}
			{background && (
				<Routes>
					<Route
						path="/posts/:postId"
						element={
							<ProtectedRoute>
								<PostDetailsModalWrapper />
							</ProtectedRoute>
						}
					/>
				</Routes>
			)}
		</>
	);
}

const router = createBrowserRouter([
	{
		path: '/*',
		element: <AppRoutes />,
	},
]);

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
