import { useState } from 'react';
import { useModeration } from '../../context/ModerationContext';
import { X, Trash2, AlertTriangle } from 'lucide-react';

export default function DeleteAccountModal() {
	const { isDeleteOpen, setIsDeleteOpen, selectedUser, handleDelete } = useModeration();
	const [confirmText, setConfirmText] = useState('');

	if (!isDeleteOpen || !selectedUser) return null;

	const isConfirmed = confirmText === 'DELETE';

	const handleSubmit = (e) => {
		e.preventDefault();
		if (!isConfirmed) return;
		handleDelete(selectedUser.id);
	};

	return (
		<div className="fixed inset-0 z-50 flex items-center justify-center p-4">
			{/* Backdrop */}
			<div 
				className="absolute inset-0 bg-black/70 backdrop-blur-sm"
				onClick={() => setIsDeleteOpen(false)}
			/>

			{/* Modal container */}
			<div className="relative w-full max-w-md bg-slate-950 border border-red-500/20 rounded-3xl p-6 shadow-[0_0_50px_rgba(239,68,68,0.1)] z-10 animate-in fade-in zoom-in-95 duration-200">
				{/* Header */}
				<div className="flex items-center justify-between pb-4 border-b border-red-500/10 mb-4">
					<h3 className="text-lg font-bold text-red-500 flex items-center gap-2.5">
						<Trash2 className="size-5" />
						Delete User Account
					</h3>
					<button 
						onClick={() => setIsDeleteOpen(false)}
						className="p-1 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white transition-colors cursor-pointer"
					>
						<X className="size-5" />
					</button>
				</div>

				<form onSubmit={handleSubmit} className="space-y-4">
					<div className="flex items-center gap-3 p-3 bg-red-500/5 rounded-2xl border border-red-500/10">
						<div className="w-10 h-10 rounded-full bg-linear-to-tr from-red-600 to-pink-600 flex items-center justify-center text-white font-bold text-sm">
							{selectedUser.name[0]}
						</div>
						<div>
							<p className="text-sm font-semibold text-white">{selectedUser.name}</p>
							<p className="text-xs text-slate-400">{selectedUser.email}</p>
						</div>
					</div>

					<div className="p-4 rounded-2xl bg-red-950/20 border border-red-500/10 text-xs text-slate-300 leading-relaxed space-y-2">
						<p className="font-bold text-red-400 flex items-center gap-1.5">
							<AlertTriangle className="size-4" />
							CRITICAL WARNING: This action cannot be undone!
						</p>
						<p>Permanently deleting this account will remove all platform associations:</p>
						<ul className="list-disc pl-4 space-y-0.5 text-slate-400">
							<li>Profiles, Posts, Comments, and Likes</li>
							<li>Conversations, Saved Posts, and Notifications</li>
							<li>Scheduled Events and Connections</li>
						</ul>
						<p className="pt-1.5 text-red-300">If the user is currently online, they will be forced to log out immediately.</p>
					</div>

					<div className="space-y-1.5">
						<label className="text-xs text-slate-300 block">
							Type <span className="font-mono font-bold text-red-400">DELETE</span> to confirm
						</label>
						<input 
							type="text"
							value={confirmText}
							onChange={(e) => setConfirmText(e.target.value)}
							placeholder="Type DELETE"
							className="w-full rounded-xl border border-red-500/20 bg-red-500/5 text-white placeholder:text-slate-600 px-4 py-2.5 text-sm focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500/20 transition-all font-mono"
						/>
					</div>

					<div className="flex items-center gap-3 pt-2">
						<button 
							type="button"
							onClick={() => setIsDeleteOpen(false)}
							className="flex-1 py-2.5 rounded-xl text-xs font-bold text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/5 transition-all cursor-pointer text-center"
						>
							Cancel
						</button>
						<button 
							type="submit"
							disabled={!isConfirmed}
							className="flex-1 py-2.5 rounded-xl text-xs font-bold text-white bg-red-600 hover:bg-red-500 disabled:opacity-40 disabled:cursor-not-allowed disabled:bg-red-900/40 transition-all shadow-[0_0_20px_rgba(220,38,38,0.2)] hover:shadow-[0_0_25px_rgba(220,38,38,0.4)] cursor-pointer text-center"
						>
							Permanently Delete
						</button>
					</div>
				</form>
			</div>
		</div>
	);
}
