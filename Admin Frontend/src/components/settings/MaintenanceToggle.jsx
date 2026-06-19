import React from 'react';
import { ToggleLeft, ToggleRight, ServerCrash } from 'lucide-react';
import { useAdminSettings } from '../../context/AdminSettingsContext';
import SettingsCard from './SettingsCard';

export default function MaintenanceToggle() {
	const { maintenanceMode, toggleMaintenance, loading } = useAdminSettings();

	return (
		<SettingsCard
			title="Maintenance Mode"
			description="Temporarily disable the Student-Alumni platform."
			icon={ServerCrash}
		>
			<div className="flex items-center gap-3.5">
				{/* Visual state text indicator */}
				<span className={`text-xs font-bold tracking-widest ${
					maintenanceMode ? 'text-amber-400' : 'text-slate-400'
				}`}>
					{maintenanceMode ? 'ACTIVE (ON)' : 'INACTIVE (OFF)'}
				</span>

				{/* Modern Premium Glass Toggle Switch with spring spring curve */}
				<button
					onClick={toggleMaintenance}
					disabled={loading}
					className={`w-14 h-8 rounded-full p-1 relative border transition-all duration-500 ease-out cursor-pointer ${
						maintenanceMode
							? 'bg-amber-500/20 border-amber-500/50 shadow-[0_0_15px_rgba(245,158,11,0.25)]'
							: 'bg-white/5 border-white/10 hover:border-white/20'
					}`}
				>
					{/* Knob with spring animation */}
					<div
						className={`size-5.5 rounded-full backdrop-blur-md shadow-md transition-all duration-500 cursor-pointer ${
							maintenanceMode
								? 'translate-x-6 bg-amber-400'
								: 'translate-x-0 bg-slate-400'
						}`}
						style={{
							transitionTimingFunction: 'cubic-bezier(0.34, 1.56, 0.64, 1)' // spring animation effect
						}}
					/>
				</button>
			</div>
		</SettingsCard>
	);
}
