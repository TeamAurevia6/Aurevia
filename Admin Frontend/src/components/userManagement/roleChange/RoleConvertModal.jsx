import React, { useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';

/**
 * RoleConvertModal — Premium Glassmorphic Confirmation Modal
 * 
 * Props:
 * - isOpen: boolean
 * - onClose: function to close modal
 * - onConfirm: function to trigger conversion
 * - batchName: string (e.g. 2022-2026)
 * - departmentName: string (e.g. Computer Science & Engineering)
 * - studentCount: number (e.g. 32)
 * - isLoading: boolean, shows loading state during conversion
 */
export default function RoleConvertModal({
	isOpen,
	onClose,
	onConfirm,
	batchName,
	departmentName,
	studentCount,
	isLoading,
}) {
	// Close on Escape key press
	useEffect(() => {
		const handleKeyDown = (e) => {
			if (e.key === 'Escape' && isOpen && !isLoading) {
				onClose();
			}
		};
		window.addEventListener('keydown', handleKeyDown);
		return () => window.removeEventListener('keydown', handleKeyDown);
	}, [isOpen, onClose, isLoading]);

	if (!isOpen) return null;

	return (
		<div className="fixed inset-0 z-50 flex items-center justify-center p-4">
			{/* Glass Backdrop */}
			<div
				className="absolute inset-0 bg-slate-950/60 backdrop-blur-md transition-opacity duration-300"
				onClick={() => {
					if (!isLoading) onClose();
				}}
			/>

			{/* Modal Container */}
			<div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-white/10 bg-[#0f172a]/80 backdrop-blur-2xl p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
				
				{/* Decorative neon accent glow */}
				<div className="absolute -left-16 -top-16 w-36 h-36 rounded-full bg-amber-500/10 blur-2xl pointer-events-none" />

				{/* Close Button */}
				<button
					onClick={onClose}
					disabled={isLoading}
					className="absolute right-4 top-4 text-slate-400 hover:text-white hover:bg-white/5 p-1 rounded-lg transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
				>
					<X className="w-5 h-5" />
				</button>

				{/* Content */}
				<div className="flex flex-col items-center text-center mt-2">
					{/* Warning Icon Container */}
					<div className="w-12 h-12 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mb-4 animate-pulse">
						<AlertTriangle className="w-6 h-6" />
					</div>

					<h3 className="text-lg font-bold text-white tracking-tight">
						Confirm Role Conversion
					</h3>
					
					<p className="text-xs text-slate-400 mt-2 leading-relaxed px-2">
						Are you sure you want to convert all students of this department into Alumni? This action updates permissions, dashboard access, and roles instantly.
					</p>

					{/* Summary Box */}
					<div className="w-full rounded-xl border border-white/5 bg-white/5 p-4 my-5 space-y-2.5 text-left text-sm">
						<div className="flex justify-between">
							<span className="text-slate-400 text-xs">Outgoing Batch:</span>
							<span className="text-slate-100 font-semibold">{batchName}</span>
						</div>
						<div className="flex justify-between">
							<span className="text-slate-400 text-xs">Department:</span>
							<span className="text-slate-100 font-semibold max-w-[200px] truncate" title={departmentName}>
								{departmentName}
							</span>
						</div>
						<div className="flex justify-between pt-2 border-t border-white/5">
							<span className="text-slate-400 text-xs">Students to Convert:</span>
							<span className="text-purple-400 font-bold">{studentCount} Students</span>
						</div>
					</div>

					{/* Buttons */}
					<div className="flex items-center gap-3 w-full">
						<button
							onClick={onClose}
							disabled={isLoading}
							className="flex-1 py-2.5 rounded-xl border border-white/10 text-slate-300 hover:bg-white/5 font-semibold text-xs transition-all duration-200 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
						>
							Cancel
						</button>
						<button
							onClick={onConfirm}
							disabled={isLoading}
							className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs shadow-lg shadow-purple-500/20 active:scale-95 transition-all duration-200 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
						>
							{isLoading ? (
								<>
									<span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
									Converting...
								</>
							) : (
								'Confirm Conversion'
							)}
						</button>
					</div>
				</div>
			</div>
		</div>
	);
}
