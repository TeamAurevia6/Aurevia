import { useState, useEffect, useLayoutEffect } from "react";
import axios from 'axios';
import { getToken, getUser, getCurrentUser, updateCurrentUser, logout } from './services/authService';
import { initSocket, disconnectSocket } from './socket/socket';
import { HelpdeskProvider } from './context/HelpdeskContext';
import HelpdeskWidget from './components/helpdesk/HelpdeskWidget';
import { createBrowserRouter, RouterProvider, Routes, Route, Outlet, useLocation, useParams, useNavigate, Navigate } from "react-router-dom";
import PostSharePage from "./pages/PostSharePage";
import PostDetailsModal from "./components/post/PostDetailsModal";
import DemoSetup from "./demo/DemoSetup";

const getCookie = (name) => {
	const value = `; ${document.cookie}`;
	const parts = value.split(`; ${name}=`);
	if (parts.length === 2) return decodeURIComponent(parts.pop().split(';').shift());
	return null;
};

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
	const [maintenance, setMaintenance] = useState(() => {
		try {
			const val = getCookie('aurevia_maintenance_mode');
			return val ? JSON.parse(val) : false;
		} catch {
			return false;
		}
	});
	const location = useLocation();
	const navigate = useNavigate();

	const [showDemoModal, setShowDemoModal] = useState(() => {
		const isDemo = sessionStorage.getItem('demoMode');
		const shownJustNow = sessionStorage.getItem('demo_modal_shown');
		if (shownJustNow === 'true') {
			sessionStorage.removeItem('demo_modal_shown');
			return false;
		}
		return !!isDemo;
	});

	const dismissDemoModal = () => {
		setShowDemoModal(false);
	};

	const [user, setUser] = useState(() => getCurrentUser());

	useEffect(() => {
		const syncUser = () => {
			const currentUser = getCurrentUser();
			setUser(prev => {
				if ((!prev && currentUser) || (prev && currentUser && prev.id !== currentUser.id)) {
					setShowSuspensionModal(true);
				}
				return currentUser;
			});
		};
		syncUser();
		window.addEventListener('aurevia_user_updated', syncUser);
		return () => {
			window.removeEventListener('aurevia_user_updated', syncUser);
		};
	}, [location.pathname]);

	useEffect(() => {
		if (!user) return;
		
		const socketClient = initSocket(user.id);
		
		const handleUserSuspended = (data) => {
			console.log("Real-time user suspension event received:", data);
			const updated = updateCurrentUser({
				suspendedUntil: data.suspendedUntil,
			});
			setUser(updated);
			setShowSuspensionModal(true);
			window.dispatchEvent(new Event('aurevia_user_updated'));
		};

		const handleUserUnsuspended = () => {
			console.log("Real-time user unsuspension event received");
			const updated = updateCurrentUser({
				suspendedUntil: null,
			});
			setUser(updated);
			setShowSuspensionModal(false);
			window.dispatchEvent(new Event('aurevia_user_updated'));
		};

		const handleUserBlocked = async (data) => {
			console.log("Real-time user block event received:", data);
			toast.error(data.reason || 'Your account has been blocked.', {
				id: 'force-logout-blocked-alert',
			});
			disconnectSocket();
			await logout();
			setUser(null);
			setShowSuspensionModal(false);
			navigate('/login', { replace: true });
		};

		const handleMaintenanceUpdated = async (data) => {
			console.log("Real-time maintenance mode event received:", data);
			if (data.enabled) {
				toast.error('Platform is under maintenance. You have been logged out.', {
					id: 'maintenance-force-logout',
				});
				const expires = new Date(Date.now() + 7 * 864e5).toUTCString();
				document.cookie = `aurevia_maintenance_mode=true; expires=${expires}; path=/`;

				disconnectSocket();
				await logout();
				setUser(null);
				setShowSuspensionModal(false);
				setMaintenance(true);
				navigate('/login', { replace: true });
			}
		};

		socketClient.on("user_suspended", handleUserSuspended);
		socketClient.on("user_unsuspended", handleUserUnsuspended);
		socketClient.on("user_blocked", handleUserBlocked);
		socketClient.on("maintenance_updated", handleMaintenanceUpdated);
		
		return () => {
			socketClient.off("user_suspended", handleUserSuspended);
			socketClient.off("user_unsuspended", handleUserUnsuspended);
			socketClient.off("user_blocked", handleUserBlocked);
			socketClient.off("maintenance_updated", handleMaintenanceUpdated);
		};
	}, [user, navigate]);

	useEffect(() => {
		const isDemo = sessionStorage.getItem('demoMode');
		if (isDemo) {
			toast.error('You are in Demo Mode. Changes are disabled.', {
				id: 'demo-mode-navigation-warning', // Prevent duplication
			});
		}
	}, [location.pathname]);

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

	useEffect(() => {
		const handleMaintenanceDetected = async () => {
			console.log("Maintenance mode detected via API. Force logging out.");
			toast.error('Platform is under maintenance. You have been logged out.', {
				id: 'maintenance-force-logout',
			});
			disconnectSocket();
			await logout();
			setUser(null);
			setShowSuspensionModal(false);
			setMaintenance(true);
			navigate('/login', { replace: true });
		};

		window.addEventListener('aurevia_maintenance_detected', handleMaintenanceDetected);
		return () => {
			window.removeEventListener('aurevia_maintenance_detected', handleMaintenanceDetected);
		};
	}, [navigate]);

	useEffect(() => {
		const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
		
		const checkStatus = async () => {
			try {
				const res = await axios.get(`${API_URL}/api/auth/maintenance-status`);
				const isM = res.data?.maintenanceMode === true;
				
				if (isM) {
					// Set cookie locally
					const expires = new Date(Date.now() + 7 * 864e5).toUTCString();
					document.cookie = `aurevia_maintenance_mode=true; expires=${expires}; path=/`;
					
					if (!maintenance) {
						setMaintenance(true);
						sessionStorage.removeItem('demoMode');
						await logout();
						setUser(null);
						setShowSuspensionModal(false);
						navigate('/login', { replace: true });
					}
				} else {
					// Clear cookie
					document.cookie = "aurevia_maintenance_mode=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
					if (maintenance) {
						setMaintenance(false);
					}
				}
			} catch (e) {
				console.error("Error checking maintenance status:", e);
			}
		};

		// Run boot check
		checkStatus();

		// Set up polling interval (every 3 seconds)
		const interval = setInterval(checkStatus, 3000);
		return () => clearInterval(interval);
	}, [maintenance, navigate]);

	if (maintenance) {
		return (
			<div className="fixed inset-0 bg-[#020617] z-9999 flex items-center justify-center p-4 select-none font-sans">
				<div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full bg-cyan-500/5 blur-[120px] pointer-events-none" />
				<div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-[400px] h-[400px] rounded-full bg-indigo-500/5 blur-[120px] pointer-events-none" />
				
				<div className="relative w-full max-w-md bg-white/5 border border-white/10 backdrop-blur-2xl rounded-3xl shadow-[0_0_50px_rgba(59,130,246,0.15)] p-8 text-center animate-in fade-in zoom-in-95 duration-300">
					<div className="w-16 h-16 rounded-full bg-cyan-500/10 text-cyan-400 flex items-center justify-center mx-auto mb-6 border border-cyan-500/20 shadow-[0_0_20px_rgba(6,182,212,0.15)]">
						<span className="text-3xl animate-pulse">🛠️</span>
					</div>
					<h3 className="text-xl sm:text-2xl font-bold text-white mb-3 tracking-tight">System Maintenance</h3>
					<p className="text-sm text-slate-300 leading-relaxed font-medium">
						Platform is currently under maintenance.
						<br />
						Please try again later.
					</p>
				</div>
			</div>
		);
	}

	const isSuspended = user && user.suspendedUntil && new Date(user.suspendedUntil) > new Date();
	const suspensionDate = isSuspended ? new Date(user.suspendedUntil).toLocaleDateString() : '';
	const demoMode = sessionStorage.getItem('demoMode');

	return (
		<div className="relative min-h-screen">
			{showDemoModal && (
				<div className="fixed inset-0 z-9999 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-md select-none font-sans">
					<div className="absolute inset-0" onClick={dismissDemoModal} />
					<div className="relative w-full max-w-md bg-[#0f172a]/85 border border-white/10 backdrop-blur-xl rounded-3xl shadow-[0_0_50px_rgba(6,182,212,0.15)] p-6 text-center animate-in fade-in zoom-in-95 duration-300">
						<div className="w-14 h-14 rounded-full bg-cyan-500/10 text-cyan-400 flex items-center justify-center mx-auto mb-4 border border-cyan-500/20 shadow-[0_0_15px_rgba(6,182,212,0.15)]">
							<span className="text-2xl animate-pulse">✨</span>
						</div>
						<h3 className="text-xl font-bold text-white mb-4">
							Demo Mode Active | You are viewing static preview data.
						</h3>
						<p className="text-sm text-slate-300 mb-6 leading-relaxed font-medium">
							All actions and data changes are isolated and disabled.
						</p>
						<button
							onClick={dismissDemoModal}
							className="w-full py-3 rounded-2xl bg-linear-to-r from-cyan-500 via-blue-500 to-indigo-500 hover:from-cyan-600 hover:to-indigo-650 text-white font-bold text-sm shadow-lg active:scale-95 transition-all cursor-pointer border border-cyan-500/20"
						>
							Got It
						</button>
					</div>
				</div>
			)}
			{isSuspended && showSuspensionModal && (
				<div className="fixed inset-0 z-9999 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-md">
					<div className="relative w-full max-w-md bg-white rounded-3xl border border-gray-200 shadow-2xl p-6 text-center animate-in fade-in zoom-in-95 duration-200">
						<div className="w-16 h-16 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto mb-4 border border-red-200">
							<span className="text-2xl animate-pulse">⚠️</span>
						</div>
						<h3 className="text-xl font-bold text-slate-800 mb-2">Account Suspended</h3>
						<p className="text-sm text-slate-600 mb-6 leading-relaxed">
							Your account has been suspended until <strong className="text-red-650 font-semibold">{suspensionDate}</strong>.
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
			<div>
				<Outlet />
			</div>
		</div>
	);
}
import { Toaster, toast } from 'sonner';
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
					{/* Demo Routes */}
					<Route
						path="/demo/student"
						element={<DemoSetup role="student" />}
					/>
					<Route
						path="/demo/alumni"
						element={<DemoSetup role="alumni" />}
					/>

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
