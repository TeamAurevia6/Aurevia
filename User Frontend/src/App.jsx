import { Routes, Route } from 'react-router-dom';
// import { useEffect, useState } from 'react';

import LandingPage from './pages/LandingPage';
// import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import PrivateRoute from './routes/PrivateRoute';
import SearchPage from './pages/SearchPage';
import CreatePostPage from './pages/CreatePostPage';
// import HelpdeskWidget from './components/helpdesk/HelpdeskWidget';
// import ChatPage from './pages/ChatPage';
// import CreateEventPage from './pages/CreateEventPage';
// import CreatePostPage from './pages/CreatePostPage';
// import EventDetailsPage from './pages/EventDetailsPage';
// import EventPage from './pages/EventPage';
// import MyEventsPage from './pages/MyEventsPage';
// import NotificationPage from './pages/NotificationPage';
// import ProfilePage from './pages/ProfilePage';
// import ProfilePostsPage from './pages/ProfilePostsPage';
// import SavedPostsPage from './pages/SavedPostsPage';
// import UserSettingsPage from './pages/SettingsPage';

// import { getToken, getUser } from './services/authService';

// function AuthAwareHelpdesk() {
// 	const [show, setShow] = useState(false);

// 	useEffect(() => {
// 		const check = () => {
// 			const token = getToken();
// 			const user = getUser();
// 			const path = window.location.pathname;

// 			const isPublic =
// 				path === '/' || path === '/login' || path === '/admin/login';

// 			const isAdmin = path.startsWith('/admin');

// 			setShow(!!token && !!user && !isPublic && !isAdmin);
// 		};

// 		check();

// 		window.addEventListener('popstate', check);

// 		const origPush = history.pushState.bind(history);
// 		const origReplace = history.replaceState.bind(history);

// 		history.pushState = (...args) => {
// 			origPush(...args);
// 			check();
// 		};

// 		history.replaceState = (...args) => {
// 			origReplace(...args);
// 			check();
// 		};

// 		return () => {
// 			window.removeEventListener('popstate', check);
// 			history.pushState = origPush;
// 			history.replaceState = origReplace;
// 		};
// 	}, []);

// 	if (!show) return null;

// 	return <HelpdeskWidget />;
// }

export default function App() {
	return (
		<>
			<Routes>
				<Route path='/' element={<LandingPage />} />
				<Route path='/login' element={<LoginPage />} />
				<Route path='/dashboard' element={<PrivateRoute><Dashboard /></PrivateRoute>} />
				{/* <Route path='/search' element={<SearchPage />} /> */}
				{/* <Route path='/login' element={<LoginPage />} /> */}
				<Route path='/dashboard' element={<Dashboard />} />
				<Route path='/search' element={<SearchPage />} />
				{/* <Route path='/profile/saved' element={<SavedPostsPage />} /> */}
				{/* <Route path='/profile/:id' element={<ProfilePage />} /> */}
				{/* <Route
					path='/profile/:id/posts'
					element={<ProfilePostsPage />}
				/> */}
				<Route path='/create-post' element={<CreatePostPage />} />
				{/* <Route path='/chats' element={<ChatPage />} /> */}
				{/* <Route path='/notifications' element={<NotificationPage />} /> */}
				{/* <Route path='/events' element={<EventPage />} /> */}
				{/* <Route path='/events/my' element={<MyEventsPage />} /> */}
				{/* <Route path='/events/:id' element={<EventDetailsPage />} /> */}
				{/* <Route path='/create-event' element={<CreateEventPage />} /> */}
				{/* <Route path='/settings' element={<UserSettingsPage />} /> */}

				{/* Catch-all route */}
				<Route path='*' element={<LandingPage />} />
			</Routes>

			{/* <AuthAwareHelpdesk /> */}
		</>
	);
}
