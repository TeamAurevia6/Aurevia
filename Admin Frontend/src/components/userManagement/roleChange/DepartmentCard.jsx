import React from 'react';
import RoleChangeStatusBadge from './RoleChangeStatusBadge';
import { Laptop, Cpu, Settings, Wrench, HardHat, FileCode } from 'lucide-react';

/**
 * DepartmentCard — Premium Department Selection Card
 * 
 * Props:
 * - department: object containing departmentName, studentCount
 * - isSelected: boolean, true if this department is selected
 * - isAnySelected: boolean, true if any department is selected
 * - status: string ('pending', 'converting', 'completed', 'failed')
 * - onSelect: function called when card is clicked
 */
export default function DepartmentCard({
	department,
	isSelected,
	isAnySelected,
	status,
	onSelect,
}) {
	const { departmentName, studentCount } = department;

	// Determine matching icon for department
	const getDepartmentIcon = (name) => {
		const lowerName = name.toLowerCase();
		if (lowerName.includes('computer') || lowerName.includes('software') || lowerName.includes('cs')) {
			return <Laptop className="w-5 h-5 text-indigo-400" />;
		}
		if (lowerName.includes('electronic') || lowerName.includes('ece') || lowerName.includes('telecom')) {
			return <Cpu className="w-5 h-5 text-cyan-400" />;
		}
		if (lowerName.includes('mechanical') || lowerName.includes('mech')) {
			return <Wrench className="w-5 h-5 text-amber-400" />;
		}
		if (lowerName.includes('civil')) {
			return <HardHat className="w-5 h-5 text-emerald-400" />;
		}
		return <FileCode className="w-5 h-5 text-purple-400" />;
	};

	const isDisabled = isAnySelected && !isSelected;
	const isCompleted = status === 'completed';

	const handleCardClick = () => {
		if (isCompleted) return; // Already converted
		if (isDisabled) return; // Another department is selected
		onSelect();
	};

	return (
		<div
			onClick={handleCardClick}
			className={`group relative overflow-hidden rounded-2xl border backdrop-blur-xl p-5 shadow-xl transition-all duration-300 ${
				isCompleted
					? 'bg-emerald-500/5 border-emerald-500/20 cursor-default opacity-80'
					: isSelected
					? 'bg-blue-500/10 border-blue-500/50 shadow-[0_0_25px_rgba(59,130,246,0.2)] scale-[1.02] cursor-pointer'
					: isDisabled
					? 'bg-[#0f172a]/20 border-white/5 opacity-40 cursor-not-allowed'
					: 'bg-[#0f172a]/40 border-white/10 hover:border-white/20 hover:scale-[1.01] hover:bg-[#0f172a]/50 cursor-pointer'
			}`}
		>
			{/* Decorative dynamic glows */}
			{isSelected && (
				<div className="absolute -right-8 -top-8 w-20 h-20 rounded-full bg-blue-500/10 blur-xl animate-pulse" />
			)}
			{isCompleted && (
				<div className="absolute -right-8 -top-8 w-20 h-20 rounded-full bg-emerald-500/10 blur-xl" />
			)}

			<div className="flex flex-col gap-4">
				{/* Top row: Icon and status */}
				<div className="flex justify-between items-start gap-4">
					<div className={`p-2.5 rounded-xl border transition-colors ${
						isCompleted
							? 'bg-emerald-500/10 border-emerald-500/30'
							: isSelected
							? 'bg-blue-500/15 border-blue-500/30'
							: 'bg-slate-800/60 border-white/5 group-hover:border-white/10'
					}`}>
						{getDepartmentIcon(departmentName)}
					</div>

					<RoleChangeStatusBadge status={isSelected ? 'selected' : status} />
				</div>

				{/* Info row */}
				<div className="space-y-1">
					<h4 className="text-sm font-bold text-white tracking-tight leading-tight group-hover:text-slate-200 transition-colors">
						{departmentName}
					</h4>
					<p className="text-xs text-slate-400">
						{studentCount} {studentCount === 1 ? 'Student' : 'Students'} Eligible
					</p>
				</div>
			</div>
		</div>
	);
}
