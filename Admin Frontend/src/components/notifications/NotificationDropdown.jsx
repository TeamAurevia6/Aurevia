import { useEffect, useRef } from 'react';
import { Eye, ShieldAlert } from 'lucide-react';

export default function NotificationDropdown({
	isOpen,
	onClose,
	onViewDetails,
	onTakeAction,
	isViewDisabled = false,
	isActionDisabled = false,
	hideTakeAction = false
}) {
	const dropdownRef = useRef(null);

	useEffect(() => {
		const handleOutsideClick = (event) => {
			if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
				onClose();
			}
		};

		if (isOpen) {
			document.addEventListener('mousedown', handleOutsideClick);
		}
		return () => {
			document.removeEventListener('mousedown', handleOutsideClick);
		};
	}, [isOpen, onClose]);

	if (!isOpen) return null;

	return (
		<div
			ref={dropdownRef}
			className="absolute right-0 top-7 z-100 w-45 rounded-xl border border-white/10 bg-slate-900/95 backdrop-blur-xl shadow-2xl p-1.5 animate-in slide-in-from-top-2 duration-200"
		>
			<button
				disabled={isViewDisabled}
				onClick={(e) => {
					e.stopPropagation();
					onViewDetails();
					onClose();
				}}
				className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold rounded-lg text-left transition-all ${
					isViewDisabled
						? 'opacity-40 cursor-not-allowed text-slate-500'
						: 'text-slate-300 hover:text-white hover:bg-white/5 cursor-pointer'
				}`}
			>
				<Eye className="size-4 shrink-0" />
				<span>View Details</span>
			</button>

			{!hideTakeAction && (
				<button
					disabled={isActionDisabled}
					onClick={(e) => {
						e.stopPropagation();
						onTakeAction();
						onClose();
					}}
					className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold rounded-lg text-left transition-all ${
						isActionDisabled
							? 'opacity-40 cursor-not-allowed text-slate-500'
							: 'text-slate-300 hover:text-white hover:bg-white/5 cursor-pointer'
					}`}
				>
					<ShieldAlert className="size-4 shrink-0" />
					<span>Take Action</span>
				</button>
			)}
		</div>
	);
}
