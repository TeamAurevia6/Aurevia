import React from 'react';

export default function SettingsCard({ title, description, children, icon: Icon }) {
	return (
		<div className="relative group overflow-hidden bg-slate-800/40 backdrop-blur-xl border border-white/10 rounded-2xl p-6 md:p-8 shadow-2xl hover:scale-[1.01] hover:border-white/20 hover:shadow-[0_10px_30px_rgba(168,85,247,0.1)] transition-all duration-500 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
			{/* Decorative background gradients for glow effect on card hover */}
			<div className="absolute -top-24 -left-24 size-48 rounded-full bg-purple-500/5 blur-3xl group-hover:scale-150 transition-transform duration-1000 pointer-events-none" />
			<div className="absolute -bottom-24 -right-24 size-48 rounded-full bg-blue-500/5 blur-3xl group-hover:scale-150 transition-transform duration-1000 pointer-events-none" />

			<div className="space-y-3 relative z-10 flex-1">
				<div className="flex items-center gap-3.5">
					{Icon && (
						<div className="flex items-center justify-center size-10 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 group-hover:shadow-[0_0_15px_rgba(168,85,247,0.2)] transition-all duration-500">
							<Icon className="size-5 transition-transform duration-500 group-hover:scale-110" />
						</div>
					)}
					<h3 className="text-base font-bold text-white tracking-wide">{title}</h3>
				</div>
				<p className="text-sm text-slate-400 leading-relaxed font-medium">{description}</p>
			</div>

			<div className="relative z-10 flex items-center justify-end shrink-0 w-full sm:w-auto">
				{children}
			</div>
		</div>
	);
}
