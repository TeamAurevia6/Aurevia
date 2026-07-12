import React from 'react';
import { useModeration } from '../../context/ModerationContext';
import { X, AlertTriangle, ShieldAlert } from 'lucide-react';

const getInitials = (name) => {
	if (!name) return 'A';
	const parts = name.trim().split(/\s+/);
	if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
	return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

/**
 * WarningModal — Modern Glassmorphic Warning Confirmation Modal
 */
export default function WarningModal() {
	const { isWarningOpen, setIsWarningOpen, selectedUser, handleWarning } = useModeration();

	if (!isWarningOpen || !selectedUser) return null;

	const handleSubmit = (e) => {
		e.preventDefault();
		handleWarning(selectedUser.id);
	};

	const currentWarnings = selectedUser.warningCount || 0;

	return (
		<div className="fixed inset-0 z-50 flex items-center justify-center p-4">
			{/* Backdrop */}
			<div 
				className="absolute inset-0 bg-black/60 backdrop-blur-sm"
				onClick={() => setIsWarningOpen(false)}
			/>

			{/* Modal container */}
			<div className="relative w-full max-w-md bg-slate-900/90 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 shadow-2xl z-10 animate-in fade-in zoom-in-95 duration-200">
				
				{/* Header */}
				<div className="flex items-center justify-between pb-4 border-b border-white/10 mb-4">
					<h3 className="text-lg font-bold text-white flex items-center gap-2.5">
						<AlertTriangle className="size-5 text-amber-500 animate-pulse" />
						Issue User Warning
					</h3>
					<button 
						onClick={() => setIsWarningOpen(false)}
						className="p-1 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white transition-colors cursor-pointer"
					>
						<X className="size-5" />
					</button>
				</div>

				<form onSubmit={handleSubmit} className="space-y-4">
					{/* User Profile Summary */}
					<div className="flex items-center gap-3 p-3 bg-white/5 rounded-2xl border border-white/5">
						{selectedUser.avatar ? (
							<img 
								src={selectedUser.avatar} 
								alt={selectedUser.name} 
								className="w-10 h-10 rounded-full object-cover border border-white/10"
							/>
						) : (
							<div className="w-10 h-10 rounded-full bg-linear-to-tr from-amber-500/20 to-orange-500/20 flex items-center justify-center text-white font-bold text-sm border border-white/10">
								{getInitials(selectedUser.name)}
							</div>
						)}
						<div>
							<p className="text-sm font-semibold text-white">{selectedUser.name}</p>
							<p className="text-xs text-slate-400">{selectedUser.email}</p>
						</div>
					</div>

					{/* Warning Stats box */}
					<div className="rounded-2xl border border-white/5 bg-slate-950/30 p-4 space-y-2 text-xs">
						<div className="flex justify-between items-center">
							<span className="text-slate-400">Current Warnings:</span>
							<span className="font-bold text-slate-200">{currentWarnings}</span>
						</div>
						<div className="flex justify-between items-center pt-2 border-t border-white/5">
							<span className="text-slate-400">New Warnings Count:</span>
							<span className="font-bold text-amber-400">{currentWarnings + 1}</span>
						</div>
					</div>

					{/* Information box */}
					<div className="p-4 rounded-2xl bg-amber-500/15 border border-amber-500/25 text-[11px] text-amber-300 leading-relaxed flex items-start gap-2.5">
						<ShieldAlert className="size-5 shrink-0 text-amber-400 mt-0.5" />
						<div>
							<p className="font-semibold mb-1">Warning Policy Details:</p>
							<ul className="list-disc pl-4 space-y-0.5 text-amber-200/95">
								<li>Issuing a warning notifies the user on their dashboard profile.</li>
								<li>Warnings track community guide violations.</li>
								<li>Multiple active warnings may subject the account to automatic block/suspension filters.</li>
							</ul>
						</div>
					</div>

					{/* Confirm/Cancel actions */}
					<div className="flex items-center gap-3 pt-2">
						<button 
							type="button"
							onClick={() => setIsWarningOpen(false)}
							className="flex-1 py-2.5 rounded-xl text-xs font-bold text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/5 transition-all cursor-pointer text-center"
						>
							Cancel
						</button>
						<button 
							type="submit"
							className="flex-1 py-2.5 rounded-xl text-xs font-bold text-white bg-amber-600 hover:bg-amber-500 transition-all shadow-[0_0_20px_rgba(245,158,11,0.2)] hover:shadow-[0_0_25px_rgba(245,158,11,0.4)] cursor-pointer text-center"
						>
							Issue Warning
						</button>
					</div>
				</form>
			</div>
		</div>
	);
}
