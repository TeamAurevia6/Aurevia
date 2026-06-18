import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';
import { useEvents } from '../context/EventContext';
import { getCurrentUser } from '../services/authService';

const iconMap = {
	success: CheckCircle,
	error: AlertCircle,
	info: Info,
};

const colorMap = {
	success: 'bg-emerald-500/90 text-white',
	error: 'bg-red-500/90 text-white',
	info: 'bg-blue-500/90 text-white',
};

export default function Toast() {
	const { toasts, removeToast } = useEvents();

	if (!toasts || toasts.length === 0) return null;

	const user = getCurrentUser();
	const isSuspended = user && user.suspendedUntil && new Date(user.suspendedUntil) > new Date();
	const positionClass = isSuspended ? "fixed top-6 right-6" : "fixed bottom-6 right-6";

	return (
		<div className={`${positionClass} z-[9999] flex flex-col gap-3 pointer-events-none`}>
			{toasts.map((toast) => {
				const Icon = iconMap[toast.type] || CheckCircle;
				return (
					<div
						key={toast.id}
						className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg backdrop-blur-sm ${
							colorMap[toast.type] || colorMap.success
						} animate-slide-up min-w-[280px] max-w-[380px]`}
					>
						<Icon className="size-5 shrink-0" />
						<p className="text-sm font-medium flex-1">{toast.message}</p>
						<button
							onClick={() => removeToast(toast.id)}
							className="shrink-0 hover:opacity-70 transition-opacity cursor-pointer"
						>
							<X className="size-4" />
						</button>
					</div>
				);
			})}
		</div>
	);
}
