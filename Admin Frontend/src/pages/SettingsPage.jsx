import React from 'react';
import { Settings, ShieldCheck } from 'lucide-react';
import Sidebar from '../components/layout/Sidebar';
import SettingsCard from '../components/settings/SettingsCard';
import ChangePasswordModal from '../components/settings/ChangePasswordModal';
import ViewModeCard from '../components/settings/ViewModeCard';
import MaintenanceToggle from '../components/settings/MaintenanceToggle';
import { useAdminSettings } from '../context/AdminSettingsContext';

export default function SettingsPage() {
	const {
		loading,
		passwordModalOpen,
		setPasswordModalOpen,
	} = useAdminSettings();

	// Format current date
	const getCurrentFormattedDate = () => {
		return new Date().toLocaleDateString('en-US', {
			weekday: 'long',
			month: 'short',
			day: 'numeric',
			year: 'numeric'
		});
	};

	// Glass Morphic Skeleton Cards (no spinners!)
	const SkeletonCard = () => (
		<div className="bg-slate-800/20 backdrop-blur-xl border border-white/5 rounded-2xl p-6 h-[220px] animate-pulse flex flex-col justify-between">
			<div className="space-y-4">
				<div className="flex items-center gap-3.5">
					<div className="size-10 rounded-xl bg-white/5" />
					<div className="h-4 bg-white/10 rounded-md w-1/3" />
				</div>
				<div className="space-y-2">
					<div className="h-3 bg-white/5 rounded-md w-full" />
					<div className="h-3 bg-white/5 rounded-md w-5/6" />
				</div>
			</div>
			<div className="pt-4 border-t border-white/5 flex justify-end">
				<div className="h-9 bg-white/10 rounded-xl w-28" />
			</div>
		</div>
	);

	return (
		<div className="min-h-screen bg-[#02040a] text-slate-100 flex flex-col lg:flex-row relative select-none">
			{/* Decorative background glows */}
			<div className="absolute top-0 right-0 w-125 h-125 rounded-full bg-purple-500/5 blur-[150px] pointer-events-none" />
			<div className="absolute bottom-0 left-0 w-125 h-125 rounded-full bg-blue-500/5 blur-[150px] pointer-events-none" />

			{/* Left: Sidebar Layout */}
			<Sidebar activeTab="settings" />

			{/* Right: Scrollable Container */}
			<main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 md:pt-20 pt-20 lg:pt-8 flex flex-col gap-6 relative z-10 overflow-y-auto h-screen">
				
				{/* Header */}
				<header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-white/10">
					<div>
						<h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center gap-2">
							Settings
						</h2>
						<p className="text-xs text-slate-400 mt-1">Manage admin controls and system configuration.</p>
					</div>

					{/* Badge status */}
					<div className="flex items-center gap-3 self-start sm:self-auto bg-[#0f172a]/60 border border-white/10 p-2 rounded-2xl">
						<span className="size-2.5 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)] animate-pulse" />
						<span className="text-xs font-bold text-slate-300 tracking-wide">Configuration Secure</span>
					</div>
				</header>

				{/* 3-Column / Responsive Cards Grid */}
				{loading ? (
					<div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
						<SkeletonCard />
						<SkeletonCard />
						<SkeletonCard />
					</div>
				) : (
					<div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
						{/* Card 1: Change Password */}
						<SettingsCard
							title="Change Password"
							description="Update your admin password securely."
							icon={Settings}
						>
							<button
								onClick={() => setPasswordModalOpen(true)}
								className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-650 hover:to-indigo-700 text-white font-bold text-xs shadow-lg shadow-purple-500/20 active:scale-[0.98] transition-all cursor-pointer text-center w-full sm:w-auto"
							>
								Change Password
							</button>
						</SettingsCard>

						{/* Card 2: View Mode */}
						<ViewModeCard />

						{/* Card 3: Maintenance Mode */}
						<MaintenanceToggle />
					</div>
				)}
			</main>

			{/* Centered Glass Modal */}
			<ChangePasswordModal
				isOpen={passwordModalOpen}
				onClose={() => setPasswordModalOpen(false)}
			/>
		</div>
	);
}
