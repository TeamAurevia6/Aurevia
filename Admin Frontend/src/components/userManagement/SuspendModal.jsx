import { useState } from 'react';
import { useModeration } from '../../context/ModerationContext';
import { X, Clock, AlertTriangle } from 'lucide-react';

export default function SuspendModal() {
	const { isSuspendOpen, setIsSuspendOpen, selectedUser, handleSuspend } = useModeration();
	const [days, setDays] = useState(1);
	const [error, setError] = useState('');

	if (!isSuspendOpen || !selectedUser) return null;

	const handleSubmit = (e) => {
		e.preventDefault();
		setError('');
		const duration = parseInt(days);
		if (isNaN(duration) || duration <= 0) {
			setError('Duration must be at least 1 day.');
			return;
		}
		handleSuspend(selectedUser.id, duration);
	};

	return (
		<div className="fixed inset-0 z-50 flex items-center justify-center p-4">
			{/* Backdrop */}
			<div 
				className="absolute inset-0 bg-black/60 backdrop-blur-sm"
				onClick={() => setIsSuspendOpen(false)}
			/>

			{/* Modal container */}
			<div className="relative w-full max-w-md bg-slate-900/90 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 shadow-2xl z-10 animate-in fade-in zoom-in-95 duration-200">
				{/* Header */}
				<div className="flex items-center justify-between pb-4 border-b border-white/10 mb-4">
					<h3 className="text-lg font-bold text-white flex items-center gap-2.5">
						<Clock className="size-5 text-purple-400" />
						Suspend User Account
					</h3>
					<button 
						onClick={() => setIsSuspendOpen(false)}
						className="p-1 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white transition-colors cursor-pointer"
					>
						<X className="size-5" />
					</button>
				</div>

				<form onSubmit={handleSubmit} className="space-y-4">
					<div className="flex items-center gap-3 p-3 bg-white/5 rounded-2xl border border-white/5">
						<div className="w-10 h-10 rounded-full bg-linear-to-tr from-purple-500 to-indigo-500 flex items-center justify-center text-white font-bold text-sm">
							{selectedUser.name[0]}
						</div>
						<div>
							<p className="text-sm font-semibold text-white">{selectedUser.name}</p>
							<p className="text-xs text-slate-400">{selectedUser.email}</p>
						</div>
					</div>

					<div className="space-y-1.5">
						<label className="text-xs font-semibold text-slate-300 block">
							Suspend Duration (Days)
						</label>
						<input 
							type="number"
							value={days}
							onChange={(e) => {
								setDays(e.target.value);
								setError('');
							}}
							min="1"
							placeholder="Enter suspension days"
							className="w-full rounded-xl border border-white/10 bg-[#0f172a]/50 text-white placeholder:text-slate-500 px-4 py-2.5 text-sm focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500/20 transition-all"
						/>
						{error && (
							<p className="text-xs font-medium text-red-400 mt-1 flex items-center gap-1.5">
								<AlertTriangle className="size-3.5 shrink-0" />
								{error}
							</p>
						)}
					</div>

					<div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-300 leading-relaxed">
						<p className="font-semibold mb-1 flex items-center gap-1.5">
							<AlertTriangle className="size-3.5" />
							Suspension Effects:
						</p>
						<ul className="list-disc pl-4 space-y-0.5">
							<li>User CAN login to Aurevia.</li>
							<li>Enters Spectator Mode (read-only access).</li>
							<li>Creation of posts, comments, likes, and events is disabled.</li>
						</ul>
					</div>

					<div className="flex items-center gap-3 pt-2">
						<button 
							type="button"
							onClick={() => setIsSuspendOpen(false)}
							className="flex-1 py-2.5 rounded-xl text-xs font-bold text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/5 transition-all cursor-pointer text-center"
						>
							Cancel
						</button>
						<button 
							type="submit"
							className="flex-1 py-2.5 rounded-xl text-xs font-bold text-white bg-purple-600 hover:bg-purple-500 transition-all shadow-[0_0_20px_rgba(147,51,234,0.3)] hover:shadow-[0_0_25px_rgba(147,51,234,0.5)] cursor-pointer text-center"
						>
							Confirm Suspension
						</button>
					</div>
				</form>
			</div>
		</div>
	);
}
