import { CheckCircle2, AlertCircle } from 'lucide-react';
import { useEvents } from '../context/EventContext';

export default function Toast() {
	const { toasts } = useEvents();

	if (!toasts || toasts.length === 0) return null;

	return (
		<div className="fixed top-6 right-6 z-9999 flex flex-col gap-3 max-w-sm w-full">
			{toasts.map((toast) => (
				<div
					key={toast.id}
					className={`flex items-start gap-3 p-4 rounded-2xl shadow-2xl border backdrop-blur-md transition-all duration-300 animate-in slide-in-from-right ${
						toast.type === 'error'
							? 'bg-red-500/10 border-red-500/25 text-red-200'
							: 'bg-emerald-500/10 border-emerald-500/25 text-emerald-200'
					}`}
				>
					{toast.type === 'error' ? (
						<AlertCircle className="size-5 text-red-400 shrink-0 mt-0.5" />
					) : (
						<CheckCircle2 className="size-5 text-emerald-400 shrink-0 mt-0.5" />
					)}
					<div className="flex-1 text-sm font-medium leading-relaxed">
						{toast.message}
					</div>
				</div>
			))}
		</div>
	);
}
