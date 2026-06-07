import { useLocation, useNavigate } from 'react-router-dom';
import {
	Home,
	Search,
	MessageCircle,
	Bell,
	Calendar,
	User,
	Settings,
	LogOut,
	PlusSquare,
} from 'lucide-react';
import { logout } from '../../../services/authService';

const NAV_ITEMS = [
	{ label: 'Home', icon: Home, path: '/dashboard' },
	{ label: 'Search', icon: Search, path: '/search' },
	{ label: 'Chats', icon: MessageCircle, path: '/chats' },
	{ label: 'Notifications', icon: Bell, path: '/notifications' },
	{ label: 'Events', icon: Calendar, path: '/events' },
	{ label: 'Create Post', icon: PlusSquare, path: '/create-post' },
	{ label: 'Profile', icon: User, path: '/profile/me' },
	{ label: 'Settings', icon: Settings, path: '/settings' },
];

/**
 * Sidebar — fixed left sidebar for desktop (250px).
 * Features: active route highlighting, hover effects, glass morphic card, logout at bottom.
 */
export default function Sidebar({ currentUser }) {
	const location = useLocation();
	const navigate = useNavigate();

	const handleLogout = () => {
		logout();
		navigate('/login');
	};

	return (
		<aside className="hidden lg:flex flex-col w-[250px] h-screen sticky top-0 bg-white/70 backdrop-blur-xl border-r border-gray-200/60 shadow-[4px_0_24px_rgba(0,0,0,0.03)]">
			{/* Brand */}
			<div className="flex items-center gap-2.5 px-5 py-5 border-b border-gray-100">
				<img
					src="/Icon.png"
					alt="Aurevia"
					className="h-16 w-auto"
				/>
				<img
					src="/Name.png"
					alt="Aurevia"
					className="h-7 w-auto"
				/>
			</div>

			{/* User mini profile */}
			<div className="px-5 py-4 border-b border-gray-100">
				<div className="flex items-center gap-3">
					<div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center text-white font-bold text-sm shadow-md">
						{currentUser?.name?.[0] || 'U'}
					</div>
					<div className="min-w-0">
						<p className="text-sm font-semibold text-gray-900 truncate">
							{currentUser?.name || 'User'}
						</p>
						<p className="text-xs text-gray-500 capitalize truncate">
							{currentUser?.role || 'Member'}
						</p>
					</div>
				</div>
			</div>

			{/* Navigation */}
			<nav className="flex-1 px-3 py-4 space-y-1">
				{NAV_ITEMS.map((item) => {
					const isActive =
						location.pathname === item.path ||
						(item.path === '/dashboard' && location.pathname === '/dashboard');
					const Icon = item.icon;

					return (
						<button
							key={item.path}
							onClick={() => navigate(item.path)}
							className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group cursor-pointer ${isActive
								? 'bg-gradient-to-r from-cyan-500/10 to-blue-500/10 text-cyan-700 shadow-sm border border-cyan-200/40'
								: 'text-gray-600 hover:bg-gray-100/80 hover:text-gray-900'
								}`}
						>
							<Icon
								className={`size-[18px] transition-transform duration-200 group-hover:scale-110 ${isActive ? 'text-cyan-600' : 'text-gray-400 group-hover:text-gray-600'
									}`}
							/>
							<span>{item.label}</span>
							{isActive && (
								<span className="ml-auto w-1.5 h-1.5 rounded-full bg-cyan-500" />
							)}
						</button>
					);
				})}
			</nav>

			{/* Logout */}
			<div className="px-3 py-4 border-t border-gray-100 mt-auto">
				<button
					onClick={handleLogout}
					className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 hover:text-red-600 transition-all duration-200 group cursor-pointer"
				>
					<LogOut className="size-[18px] transition-transform duration-200 group-hover:scale-110" />
					<span>Logout</span>
				</button>
			</div>
		</aside>
	);
}
