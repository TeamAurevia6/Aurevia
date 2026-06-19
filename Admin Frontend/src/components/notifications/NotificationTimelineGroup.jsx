import NotificationCard from './NotificationCard';

export default function NotificationTimelineGroup({ title, notifications }) {
	if (!notifications || notifications.length === 0) return null;

	return (
		<div className="space-y-3.5">
			{/* Glassmorphic timeline header label */}
			<div className="flex">
				<div className="px-4 py-2 rounded-xl border border-white/10 bg-slate-900/60 backdrop-blur-md text-[10px] font-bold text-slate-400 tracking-wider uppercase select-none">
					{title}
				</div>
			</div>

			{/* Timeline Group Card List */}
			<div className="space-y-5">
				{notifications.map((notification) => (
					<NotificationCard
						key={notification.id}
						notification={notification}
					/>
				))}
			</div>
		</div>
	);
}
