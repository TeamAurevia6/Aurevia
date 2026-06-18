import React from 'react';

/**
 * RoleChangeStatusBadge — Glass Morphic Pill Badge
 * 
 * States & Styles:
 * - pending: Gray theme
 * - selected: Blue Glow theme
 * - converting: Blue Glow with animated pulse
 * - completed: Green theme with neon pulse glow
 * - failed: Red theme with error glow
 */
export default function RoleChangeStatusBadge({ status }) {
	const currentStatus = (status || 'pending').toLowerCase();

	const statusStyles = {
		pending: {
			bg: 'bg-slate-800/40 backdrop-blur-md',
			border: 'border-white/5',
			text: 'text-slate-400',
			dot: 'bg-slate-500 shadow-[0_0_8px_rgba(100,116,139,0.5)]',
			label: 'Pending',
		},
		selected: {
			bg: 'bg-blue-500/10 backdrop-blur-md',
			border: 'border-blue-500/20',
			text: 'text-blue-400 font-bold',
			dot: 'bg-blue-400 shadow-[0_0_10px_rgba(96,165,250,0.8)] animate-pulse',
			label: 'Selected',
		},
		converting: {
			bg: 'bg-amber-500/10 backdrop-blur-md',
			border: 'border-amber-500/20',
			text: 'text-amber-400 font-bold',
			dot: 'bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.8)] animate-ping',
			label: 'Converting...',
		},
		completed: {
			bg: 'bg-emerald-500/10 backdrop-blur-md',
			border: 'border-emerald-500/20',
			text: 'text-emerald-400 font-bold',
			dot: 'bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.8)] animate-pulse',
			label: 'Completed',
		},
		failed: {
			bg: 'bg-rose-500/10 backdrop-blur-md',
			border: 'border-rose-500/20',
			text: 'text-rose-400 font-bold',
			dot: 'bg-rose-400 shadow-[0_0_10px_rgba(248,113,113,0.8)]',
			label: 'Failed',
		},
	};

	const style = statusStyles[currentStatus] || statusStyles.pending;

	return (
		<div
			className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-[11px] uppercase tracking-wider transition-all duration-300 ${style.bg} ${style.border} ${style.text}`}
		>
			<span className={`w-2 h-2 rounded-full ${style.dot}`} />
			<span>{style.label}</span>
		</div>
	);
}
