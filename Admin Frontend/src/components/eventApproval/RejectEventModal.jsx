import { useState, useEffect } from 'react';
import { X, AlertOctagon } from 'lucide-react';

export default function RejectEventModal({ isOpen, onClose, onConfirm }) {
	const [reason, setReason] = useState('');
	const [isAnimating, setIsAnimating] = useState(false);

	// Sync local animation state with open/close triggers
	useEffect(() => {
		if (isOpen) {
			setIsAnimating(true);
		} else {
			const timer = setTimeout(() => setIsAnimating(false), 200);
			return () => clearTimeout(timer);
		}
	}, [isOpen]);

	if (!isOpen && !isAnimating) return null;

	const isValid = reason.trim().length >= 10;

	const handleSubmit = (e) => {
		e.preventDefault();
		if (isValid) {
			onConfirm(reason);
			setReason('');
		}
	};

	return (
		<div className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-all duration-305 ${
			isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
		}`}>
			{/* Backdrop overlay */}
			<div
				className="absolute inset-0 bg-black/60 backdrop-blur-xs"
				onClick={onClose}
			/>

			{/* Modal container card */}
			<div className={`relative w-full max-w-md bg-slate-900/95 border border-white/10 p-5 rounded-2xl shadow-2xl backdrop-blur-xl transition-all duration-300 transform ${
				isOpen ? 'scale-100 translate-y-0' : 'scale-95 translate-y-4'
			}`}>
				{/* Top right close button */}
				<button
					onClick={onClose}
					className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-all cursor-pointer"
				>
					<X className="size-5" />
				</button>

				{/* Header title */}
				<div className="flex items-center gap-3.5 pb-4 border-b border-white/10 select-none">
					<div className="p-2.5 rounded-2xl bg-rose-500/10 text-rose-400 border border-rose-500/25">
						<AlertOctagon className="size-6 shrink-0" />
					</div>
					<div>
						<h3 className="text-lg font-extrabold text-white">Reject Event Proposal</h3>
						<p className="text-xs text-slate-400 mt-0.5">Please provide a reason for rejecting this alumni event request.</p>
					</div>
				</div>

				{/* Form input fields */}
				<form onSubmit={handleSubmit} className="mt-5 space-y-4">
					<div className="space-y-2">
						<label htmlFor="rejection-reason" className="block text-xs font-bold uppercase tracking-wider text-slate-300 select-none">
							Reason for Rejection <span className="text-rose-400">*</span>
						</label>
						<textarea
							id="rejection-reason"
							required
							rows={4}
							value={reason}
							onChange={(e) => setReason(e.target.value)}
							placeholder="Enter the justification for rejecting this request (minimum 10 characters)..."
							className="w-full bg-[#030712]/50 border border-white/10 rounded-2xl py-3.5 px-4 text-sm font-medium text-white placeholder:text-slate-500 focus:outline-none focus:border-rose-500/40 focus:ring-1 focus:ring-rose-500/30 transition-all"
						/>
						<div className="flex justify-between items-center text-[11px] text-slate-500 select-none px-1">
							<span>Min. 10 characters required</span>
							<span className={reason.trim().length >= 10 ? 'text-emerald-400 font-semibold' : 'text-slate-400 font-semibold'}>
								{reason.trim().length} chars
							</span>
						</div>
					</div>

					{/* Modal Action Buttons */}
					<div className="flex items-center justify-end gap-3 pt-3 border-t border-white/10 select-none">
						<button
							type="button"
							onClick={onClose}
							className="px-5 py-2.5 text-xs font-semibold text-slate-300 hover:text-white rounded-xl border border-white/10 hover:border-white/20 bg-white/5 hover:bg-white/10 transition-all cursor-pointer"
						>
							Cancel
						</button>
						<button
							type="submit"
							disabled={!isValid}
							className={`px-5 py-2.5 text-xs font-bold rounded-xl border transition-all flex items-center gap-1.5 cursor-pointer ${
								isValid
									? 'bg-rose-500 hover:bg-rose-600 text-white border-rose-500/20 hover:shadow-[0_0_15px_rgba(239,68,68,0.3)] hover:scale-[1.02] active:scale-[0.98]'
									: 'bg-rose-500/10 text-rose-500/50 border-rose-500/15 cursor-not-allowed'
							}`}
						>
							Reject Event
						</button>
					</div>
				</form>
			</div>
		</div>
	);
}
