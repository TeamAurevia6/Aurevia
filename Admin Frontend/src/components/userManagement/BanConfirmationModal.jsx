import { useModeration } from '../../context/ModerationContext';
import { X, ShieldAlert, AlertTriangle } from 'lucide-react';

export default function BanConfirmationModal() {
	const { isBanOpen, setIsBanOpen, selectedUser, handleBan, handleUnban } = useModeration();

	if (!isBanOpen || !selectedUser) return null;

	const isCurrentlyBanned = selectedUser.isBanned;

	const handleConfirm = () => {
		if (isCurrentlyBanned) {
			handleUnban(selectedUser.id);
		} else {
			handleBan(selectedUser.id);
		}
	};

	return (
		<div className="fixed inset-0 z-50 flex items-center justify-center p-4">
			{/* Backdrop */}
			<div 
				className="absolute inset-0 bg-black/60 backdrop-blur-sm"
				onClick={() => setIsBanOpen(false)}
			/>

			{/* Modal container */}
			<div className="relative w-full max-w-md bg-slate-900/90 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 shadow-2xl z-10 animate-in fade-in zoom-in-95 duration-200">
				{/* Header */}
				<div className="flex items-center justify-between pb-4 border-b border-white/10 mb-4">
					<h3 className="text-lg font-bold text-white flex items-center gap-2.5">
						<ShieldAlert className={`size-5 ${isCurrentlyBanned ? 'text-emerald-400' : 'text-red-500'}`} />
						{isCurrentlyBanned ? 'Lift Permanent Ban' : 'Permanently Ban User'}
					</h3>
					<button 
						onClick={() => setIsBanOpen(false)}
						className="p-1 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white transition-colors cursor-pointer"
					>
						<X className="size-5" />
					</button>
				</div>

				<div className="space-y-4">
					<div className="flex items-center gap-3 p-3 bg-white/5 rounded-2xl border border-white/5">
						<div className="w-10 h-10 rounded-full bg-linear-to-tr from-red-500 to-pink-500 flex items-center justify-center text-white font-bold text-sm">
							{selectedUser.name[0]}
						</div>
						<div>
							<p className="text-sm font-semibold text-white">{selectedUser.name}</p>
							<p className="text-xs text-slate-400">{selectedUser.email}</p>
						</div>
					</div>

					<div className="text-sm text-slate-300 leading-relaxed">
						{isCurrentlyBanned ? (
							<p>Are you sure you want to lift the permanent ban on this user? This will restore their full platform access.</p>
						) : (
							<div className="space-y-3">
								<p className="text-red-400 font-semibold flex items-center gap-2">
									<AlertTriangle className="size-5 shrink-0" />
									Warning: This action is highly restrictive!
								</p>
								<p>Are you sure you want to permanently ban this user from Aurevia? This will immediately:</p>
								<ul className="list-disc pl-5 space-y-1 text-xs text-slate-400">
									<li>Block their login permanently.</li>
									<li>Revoke access to all protected pages and sub-modules.</li>
									<li>Prevent them from interacting or chatting with any active user.</li>
								</ul>
							</div>
						)}
					</div>

					<div className="flex items-center gap-3 pt-2">
						<button 
							type="button"
							onClick={() => setIsBanOpen(false)}
							className="flex-1 py-2.5 rounded-xl text-xs font-bold text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/5 transition-all cursor-pointer text-center"
						>
							Cancel
						</button>
						<button 
							type="button"
							onClick={handleConfirm}
							className={`flex-1 py-2.5 rounded-xl text-xs font-bold text-white transition-all cursor-pointer text-center ${
								isCurrentlyBanned 
									? 'bg-emerald-600 hover:bg-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:shadow-[0_0_25px_rgba(16,185,129,0.5)]'
									: 'bg-red-600 hover:bg-red-500 shadow-[0_0_20px_rgba(239,68,68,0.3)] hover:shadow-[0_0_25px_rgba(239,68,68,0.5)]'
							}`}
						>
							{isCurrentlyBanned ? 'Lift Ban' : 'Confirm Permanent Ban'}
						</button>
					</div>
				</div>
			</div>
		</div>
	);
}
