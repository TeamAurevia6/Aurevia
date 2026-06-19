import { Check, X } from 'lucide-react';

export default function ApprovalActionBar({ status, onApprove, onReject, isSubmitting }) {
	const isPending = status === 'pending';
	const isDisabled = !isPending || isSubmitting;

	return (
		<div className="w-full flex flex-col gap-4 p-5 rounded-3xl border border-white/10 bg-[#0f172a]/60 backdrop-blur-xl shadow-2xl select-none text-left">
			{/* Moderation Status (positioned at top of block) */}
			<div>
				<span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Moderation Status</span>
				<div className="flex items-center gap-2 mt-1.5">
					<span className={`size-2.5 rounded-full ${
						status === 'approved' 
							? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]' 
							: status === 'rejected'
							? 'bg-rose-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]'
							: 'bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.5)] animate-pulse'
					}`} />
					<span className="text-xs font-extrabold text-white uppercase tracking-wide">
						{status === 'approved' && 'Approved'}
						{status === 'rejected' && 'Rejected'}
						{status === 'pending' && 'Awaiting Moderation'}
					</span>
				</div>
			</div>

			{/* Buttons in one line taking equal width */}
			<div className="grid grid-cols-2 gap-3 w-full">
				{/* Reject button (Glass Red Button) */}
				<button
					type="button"
					disabled={isDisabled}
					onClick={onReject}
					className={`flex items-center justify-center gap-1.5 py-3 rounded-xl border text-xs font-bold transition-all duration-300 cursor-pointer ${
						isPending
							? 'bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border-rose-500/20 hover:border-rose-500/35 hover:shadow-[0_0_15px_rgba(239,68,68,0.2)] hover:scale-[1.02] active:scale-[0.98]'
							: 'bg-rose-500/5 text-rose-500/20 border-rose-500/5 cursor-not-allowed'
					}`}
				>
					<X className="size-4 shrink-0" />
					<span>Reject</span>
				</button>

				{/* Approve button (Glass Green Button) */}
				<button
					type="button"
					disabled={isDisabled}
					onClick={onApprove}
					className={`flex items-center justify-center gap-1.5 py-3 rounded-xl border text-xs font-extrabold transition-all duration-300 cursor-pointer ${
						isPending
							? 'bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border-emerald-500/20 hover:border-emerald-500/35 hover:shadow-[0_0_15px_rgba(16,185,129,0.25)] hover:scale-[1.02] active:scale-[0.98]'
							: 'bg-emerald-500/5 text-emerald-500/20 border-emerald-500/5 cursor-not-allowed'
					}`}
				>
					<Check className="size-4 shrink-0" />
					<span>Approve</span>
				</button>
			</div>
		</div>
	);
}
