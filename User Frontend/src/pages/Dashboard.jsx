import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getCurrentUser, isAuthenticated } from "../services/authService";
import Sidebar from "../components/Dashboard/Sidebar/Sidebar";
import MobileSidebar from "../components/Dashboard/Sidebar/MobileSidebar";
import Feed from "../components/Dashboard/Feed/Feed";
import RightSidebar from "../components/Dashboard/RightSidebar/RightSidebar";
import Toast from "../components/shared/Toast";
import useToast from "../hooks/useToast";

/**
 * Dashboard — 3-column layout page.
 *
 * LEFT:   Sidebar (desktop) / MobileSidebar (mobile)
 * CENTER: Feed (scrollable, WelcomeCard + Posts + Carousels)
 * RIGHT:  RightSidebar (role-based events)
 */
export default function Dashboard() {
	const navigate = useNavigate();
	const { toasts, addToast, removeToast } = useToast();

	const [currentUser, setCurrentUser] = useState(() => getCurrentUser());

	useEffect(() => {
		const handleUserUpdate = () => {
			setCurrentUser(getCurrentUser());
		};
		window.addEventListener('aurevia_user_updated', handleUserUpdate);
		return () => {
			window.removeEventListener('aurevia_user_updated', handleUserUpdate);
		};
	}, []);

	// Redirect if not authenticated
	useEffect(() => {
		if (!isAuthenticated() || !currentUser) {
			navigate("/login");
		}
	}, [currentUser, navigate]);

	if (!currentUser) return null;

	return (
		<div className='min-h-screen bg-gray-50/80'>
			{/* Mobile sidebar + top bar */}
			<MobileSidebar currentUser={currentUser} />

			<div className='flex'>
				{/* Left sidebar — desktop */}
				<Sidebar currentUser={currentUser} />

				{/* Center feed */}
				<main className='flex-1 min-w-0 pt-16 lg:pt-0 bg-linear-to-br from-[#83c8f5]/65 via-[#eff4f9]/85 to-[#83c8f5]/65'>
					<div className='max-w-2xl mx-auto px-4 py-6'>
						<Feed currentUser={currentUser} addToast={addToast} />
					</div>
				</main>

				{/* Right sidebar */}
				<RightSidebar currentUser={currentUser} />
			</div>

			{/* Toast notifications */}
			<Toast toasts={toasts} removeToast={removeToast} />
		</div>
	);
}
