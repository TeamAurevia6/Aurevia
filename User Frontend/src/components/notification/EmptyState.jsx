import { BellOff } from 'lucide-react';

/**
 * EmptyState — Centered glass morphic empty state for when no notifications exist.
 */
export default function EmptyState() {
	return (
		<div className="flex flex-col items-center justify-center py-24 px-6">
			<div className="relative">
				{/* Glow ring */}
				<div className="absolute inset-0 w-24 h-24 rounded-full bg-linear-to-br from-cyan-400/20 to-blue-500/20 blur-xl" />
				{/* Icon container */}
				<div className="relative w-24 h-24 rounded-full bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg flex items-center justify-center">
					<BellOff className="size-10 text-gray-300" strokeWidth={1.5} />
				</div>
			</div>

			<h3 className="mt-6 text-lg font-semibold text-gray-800">
				No notifications yet
			</h3>
			<p className="mt-2 text-sm text-gray-500 text-center max-w-xs leading-relaxed">
				You'll see updates and activity here when your connections, posts, and events have new activity.
			</p>

			{/* Decorative dots */}
			<div className="flex items-center gap-1.5 mt-6">
				<span className="w-1.5 h-1.5 rounded-full bg-cyan-400/40" />
				<span className="w-1.5 h-1.5 rounded-full bg-blue-400/30" />
				<span className="w-1.5 h-1.5 rounded-full bg-indigo-400/20" />
			</div>
		</div>
	);
}
