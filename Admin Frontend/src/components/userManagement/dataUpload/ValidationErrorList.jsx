import { AlertCircle, Terminal, HelpCircle } from 'lucide-react';

export default function ValidationErrorList({ errors }) {
	if (!errors || errors.length === 0) return null;

	const headerErrors = errors.filter(e => e.row === 'Header');
	const rowErrors = errors.filter(e => e.row !== 'Header');

	return (
		<div className="w-full rounded-2xl border border-red-500/25 bg-red-950/10 backdrop-blur-xl overflow-hidden shadow-2xl transition-all duration-300">
			{/* Error Header */}
			<div className="px-5 py-4 border-b border-red-500/20 bg-red-500/10 flex items-center justify-between">
				<div className="flex items-center gap-2 text-red-400">
					<AlertCircle className="size-5" />
					<h3 className="text-sm font-bold tracking-wide">Validation Failures Detected</h3>
				</div>
				<span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-500/20 text-red-300 font-mono">
					{errors.length} {errors.length === 1 ? 'Error' : 'Errors'}
				</span>
			</div>

			{/* Error List Body */}
			<div className="p-5 flex flex-col gap-4">
				<p className="text-xs text-slate-400 leading-relaxed">
					Please correct the following errors in your source document and re-upload. File verification failed.
				</p>

				<div className="max-h-60 overflow-y-auto divide-y divide-red-500/10 pr-1 space-y-1.5 scrollbar-thin scrollbar-thumb-red-500/20 scrollbar-track-transparent">
					{/* Display Header/Schema Errors first */}
					{headerErrors.map((err, i) => (
						<div 
							key={`header-${i}`} 
							className="py-2.5 px-3 rounded-xl bg-red-500/5 border border-red-500/10 flex items-start gap-2.5 text-xs text-red-300 font-medium"
						>
							<Terminal className="size-4 text-red-400 mt-0.5 shrink-0" />
							<div>
								<span className="text-red-400 font-bold font-mono text-[10px] uppercase tracking-wider block mb-0.5">
									Schema Error
								</span>
								<span className="leading-relaxed">{err.error}</span>
							</div>
						</div>
					))}

					{/* Display Row-level validation errors */}
					{rowErrors.map((err, i) => (
						<div 
							key={`row-${i}`} 
							className="py-2.5 px-3 rounded-xl hover:bg-red-500/5 transition-colors flex items-start gap-2.5 text-xs text-red-200"
						>
							<div className="size-5 rounded-md bg-red-500/10 border border-red-500/20 flex items-center justify-center text-[10px] font-mono font-bold text-red-400 shrink-0 mt-0.5">
								{err.row}
							</div>
							<div className="space-y-0.5">
								<span className="text-slate-400 font-semibold block text-[10px]">
									Row {err.row} Verification
								</span>
								<p className="leading-relaxed text-slate-300">{err.error}</p>
							</div>
						</div>
					))}
				</div>
			</div>

			{/* Help/Instruction Banner */}
			<div className="px-5 py-3.5 bg-white/2 bg-gradient-to-r from-transparent to-red-500/5 border-t border-red-500/10 flex items-start gap-2">
				<HelpCircle className="size-4 text-slate-400 mt-0.5 shrink-0" />
				<p className="text-[10px] text-slate-400 leading-normal">
					Tip: Double check email uniqueness, batch formatting (e.g. 2022-2026), and ensure roles are exact ('Student' or 'Alumni').
				</p>
			</div>
		</div>
	);
}
