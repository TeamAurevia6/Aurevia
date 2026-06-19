import { useState } from 'react';
import {
	LayoutDashboard,
	Users,
	CalendarCheck,
	Bell,
	Settings,
	LogOut,
	Menu,
	X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAdminNotifications } from '../../context/AdminNotificationContext';

export default function Sidebar({ activeTab, setActiveTab }) {
	const [isOpen, setIsOpen] = useState(false);
	const navigate = useNavigate();
	const { unreadCount } = useAdminNotifications();

	const menuItems = [
		{ id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, category: 'Main' },
		{ id: 'users', label: 'User Management', icon: Users, category: 'Main' },
		{ id: 'events', label: 'Event Approval', icon: CalendarCheck, category: 'Moderation' },
		{ id: 'notifications', label: 'Notifications', icon: Bell, category: 'Moderation' },
		// { id: 'audit', label: 'Audit Logs', icon: FileSpreadsheet, category: 'Security', locked: true },
		// { id: 'moderation', label: 'Moderation Tools', icon: ShieldAlert, category: 'Security', locked: true },
		{ id: 'settings', label: 'Settings', icon: Settings, category: 'Configuration' },
	];

	const handleLogout = () => {
		localStorage.removeItem('admin_token');
		localStorage.removeItem('admin_user');
		navigate('/admin/login');
	};

	const SidebarContent = () => (
		<div className="flex flex-col h-full bg-[#030712]/60 backdrop-blur-xl border-r border-white/10 text-slate-300 p-5 select-none">
			{/* Brand Header */}
			<div className="flex items-center gap-3 px-2 pb-4 pt-1 mb-6">
				<div className="flex items-center gap-2.5 pb-5 border-b border-white/10">
					<img
						src="/Icon.png"
						alt="Aurevia"
						className="h-16 w-auto"
					/>
					<img
						src="/Admin_Name.png"
						alt="Aurevia"
						className="h-7 w-auto"
					/>
				</div>
			</div>

			{/* Navigation List */}
			<div className="flex-1 overflow-y-auto space-y-6 pr-1">
				{/* Grouping items by category */}
				{['Main', 'Moderation', 'Security', 'Configuration'].map((category) => {
					const items = menuItems.filter(item => item.category === category);
					if (items.length === 0) return null;

					return (
						<div key={category} className="space-y-1.5">
							<p className="text-[10px] font-bold text-slate-500 tracking-widest uppercase px-3 mb-2">{category}</p>
							{items.map((item) => {
								const Icon = item.icon;
								const isActive = activeTab === item.id;

								return (
									<button
										key={item.id}
										onClick={() => {
											if (item.locked) {
												alert(`${item.label} backend modules are prepared in frontend architecture and will be unlocked when the backend APIs are connected.`);
												return;
											}
											if (item.id === 'users') {
												navigate('/admin/user-management');
											} else if (item.id === 'events') {
												navigate('/admin/event-approval');
											} else if (item.id === 'notifications') {
												navigate('/admin/notifications');
											} else if (item.id === 'settings') {
												navigate('/admin/settings');
											} else {
												navigate('/admin/dashboard', { state: { activeTab: item.id } });
												if (setActiveTab) {
													setActiveTab(item.id);
												}
											}
											setIsOpen(false);
										}}
										className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all duration-300 group text-sm cursor-pointer ${isActive
											? 'bg-gradient-to-r from-purple-500/20 to-indigo-500/10 text-white border-l-4 border-purple-500 shadow-[0_4px_20px_rgba(168,85,247,0.15)]'
											: 'hover:bg-white/5 text-slate-400 hover:text-slate-200'
											}`}
									>
										<div className="flex items-center gap-3">
											<Icon className={`size-5 transition-transform duration-300 group-hover:scale-110 ${isActive ? 'text-purple-400' : 'text-slate-400 group-hover:text-slate-300'
												}`} />
											<span className="font-medium">{item.label}</span>
										</div>

										{item.id === 'notifications' && unreadCount > 0 && (
											<span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-500 text-white shadow-[0_0_10px_rgba(168,85,247,0.4)] shrink-0 animate-pulse">
												{unreadCount > 99 ? '99+' : unreadCount}
											</span>
										)}
									</button>
								);
							})}
						</div>
					);
				})}
			</div>

			{/* Footer Action */}
			<div className="pt-4 border-t border-white/5">
				<button
					onClick={handleLogout}
					className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-400 hover:text-red-400 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 transition-all duration-300 cursor-pointer"
				>
					<LogOut className="size-5" />
					<span className="font-semibold text-sm">Logout</span>
				</button>
			</div>
		</div>
	);

	return (
		<>
			{/* Desktop Sidebar (Permanent) */}
			<aside className="hidden lg:block w-64 h-screen sticky top-0 shrink-0">
				<SidebarContent />
			</aside>

			{/* Mobile Header (Hamburger Bar) */}
			<div className="lg:hidden fixed top-0 left-0 right-0 z-40 h-16 flex items-center justify-between px-4 bg-[#030712]/80 backdrop-blur-md border-b border-white/10">
				<div className="flex items-center gap-2.5">
					<div className="flex items-center gap-2.5 py-5 lg:border-b lg:border-white/10">
						<img
							src="/Icon.png"
							alt="Aurevia"
							className="h-10 w-auto"
						/>
						<img
							src="/Admin_Name.png"
							alt="Aurevia"
							className="h-5 w-auto"
						/>
					</div>
				</div>

				<button
					onClick={() => setIsOpen(!isOpen)}
					className="p-1.5 rounded-lg bg-white/5 text-slate-300 hover:bg-white/10 focus:outline-none cursor-pointer"
				>
					{isOpen ? <X className="size-6" /> : <Menu className="size-6" />}
				</button>
			</div>

			{/* Mobile Drawer Overlay */}
			{isOpen && (
				<div
					className="lg:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-xs transition-opacity duration-300"
					onClick={() => setIsOpen(false)}
				/>
			)}

			{/* Mobile Drawer Sidebar */}
			<aside
				className={`lg:hidden fixed top-0 bottom-0 left-0 z-50 w-64 transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'
					}`}
			>
				<SidebarContent />
			</aside>
		</>
	);
}
