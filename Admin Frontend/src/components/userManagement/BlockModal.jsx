import { useState } from 'react';
import { useModeration } from '../../context/ModerationContext';
import { X, Ban, AlertTriangle } from 'lucide-react';

export default function BlockModal() {
	const { isBlockOpen, setIsBlockOpen, selectedUser, handleBlock } = useModeration();
	const [days, setDays] = useState(8);
	const [error, setError] = useState('');

	if (!isBlockOpen || !selectedUser) return null;

	const handleSubmit = (e) => {
		e.preventDefault();
		setError('');
		const duration = parseInt(days);
		if (isNaN(duration) || duration <= 7) {
			setError('Block duration must be greater than 7 days.');
			return;
		}
		handleBlock(selectedUser.id, duration);
	};

	return (
		<div className="fixed inset-0 z-50 flex items-center justify-center p-4">
			{/* Backdrop */}
			<div 
				className="absolute inset-0 bg-black/60 backdrop-blur-sm"
				onClick={() => setIsBlockOpen(false)}
			/>

			{/* Modal container */}
			<div className="relative w-full max-w-md bg-slate-900/90 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 shadow-2xl z-10 animate-in fade-in zoom-in-95 duration-200">
				{/* Header */}
				<div className="flex items-center justify-between pb-4 border-b border-white/10 mb-4">
					<h3 className="text-lg font-bold text-white flex items-center gap-2.5">
						<Ban className="size-5 text-orange-400" />
						Temporarily Block User
					</h3>
					<button 
						onClick={() => setIsBlockOpen(false)}
						className="p-1 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white transition-colors cursor-pointer"
					>
						<X className="size-5" />
					</button>
				</div>

				<form onSubmit={handleSubmit} className="space-y-4">
					<div className="flex items-center gap-3 p-3 bg-white/5 rounded-2xl border border-white/5">
						<div className="w-10 h-10 rounded-full bg-linear-to-tr from-orange-500 to-red-500 flex items-center justify-center text-white font-bold text-sm">
							{selectedUser.name[0]}
						</div>
						<div>
							<p className="text-sm font-semibold text-white">{selectedUser.name}</p>
							<p className="text-xs text-slate-400">{selectedUser.email}</p>
						</div>
					</div>

					<div className="space-y-1.5">
						<label className="text-xs font-semibold text-slate-300 block">
							Block Duration (Days)
						</label>
						<input 
							type="number"
							value={days}
							onChange={(e) => {
								setDays(e.target.value);
								setError('');
							}}
							min="8"
							placeholder="Enter block days (>7)"
							className="w-full rounded-xl border border-white/10 bg-[#0f172a]/50 text-white placeholder:text-slate-500 px-4 py-2.5 text-sm focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500/20 transition-all"
						/>
						{error && (
							<p className="text-xs font-medium text-red-400 mt-1 flex items-center gap-1.5">
								<AlertTriangle className="size-3.5 shrink-0" />
								{error}
							</p>
						)}
					</div>

					<div className="p-4 rounded-2xl bg-orange-500/10 border border-orange-500/20 text-[11px] text-orange-300 leading-relaxed">
						<p className="font-semibold mb-1 flex items-center gap-1.5">
							<AlertTriangle className="size-3.5" />
							Temporary Block Effects:
						</p>
						<ul className="list-disc pl-4 space-y-0.5">
							<li>User CANNOT log in to their account.</li>
							<li>Attempts to login will show an error specifying the block expiration date.</li>
							<li>Login is automatically restored after the block duration ends.</li>
						</ul>
					</div>

					<div className="flex items-center gap-3 pt-2">
						<button 
							type="button"
							onClick={() => setIsBlockOpen(false)}
							className="flex-1 py-2.5 rounded-xl text-xs font-bold text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/5 transition-all cursor-pointer text-center"
						>
							Cancel
						</button>
						<button 
							type="submit"
							className="flex-1 py-2.5 rounded-xl text-xs font-bold text-white bg-orange-600 hover:bg-orange-500 transition-all shadow-[0_0_20px_rgba(249,115,22,0.3)] hover:shadow-[0_0_25px_rgba(249,115,22,0.5)] cursor-pointer text-center"
						>
							Confirm Temporary Block
						</button>
					</div>
				</form>
			</div>
		</div>
	);
}
