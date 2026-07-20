import { useRef, useEffect } from 'react';
import { useModeration } from '../../context/ModerationContext';
import { MoreHorizontal, AlertTriangle, Clock, Ban, ShieldAlert, Trash2 } from 'lucide-react';

export default function UserActionDropdown({ user, isOpen, setIsOpen }) {
	const dropdownRef = useRef(null);
	const menuRef = useRef(null);
	const {
		setSelectedUser,
		handleWarning,
		setIsSuspendOpen,
		setIsBlockOpen,
		setIsBanOpen,
		setIsDeleteOpen,
		setIsWarningOpen
	} = useModeration();

	const isSuspended = user.suspendedUntil && new Date(user.suspendedUntil) > new Date();
	const isBlocked = user.blockedUntil && new Date(user.blockedUntil) > new Date();

	// Close when clicking outside
	useEffect(() => {
		const handleOutsideClick = (event) => {
			if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
				setIsOpen(false);
			}
		};
		if (isOpen) {
			document.addEventListener('mousedown', handleOutsideClick);
		}
		return () => {
			document.removeEventListener('mousedown', handleOutsideClick);
		};
	}, [isOpen, setIsOpen]);

	// Auto-scroll dropdown menu into view smoothly when opened
	useEffect(() => {
		if (isOpen && menuRef.current) {
			const timer = setTimeout(() => {
				menuRef.current.scrollIntoView({
					behavior: 'smooth',
					block: 'nearest',
				});
			}, 120);
			return () => clearTimeout(timer);
		}
	}, [isOpen]);

	const triggerAction = (actionFn) => {
		setSelectedUser(user);
		actionFn();
		setIsOpen(false);
	};

	const triggerWarning = () => {
		setSelectedUser(user);
		setIsWarningOpen(true);
		setIsOpen(false);
	};

	return (
		<div className="relative" ref={dropdownRef}>
			<button 
				onClick={() => setIsOpen(!isOpen)}
				className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer"
				aria-label="Actions"
			>
				<MoreHorizontal className="size-5" />
			</button>

			{isOpen && (() => {
				const isAccountDeleted = user.isDeleted || user.status === 'deleted';
				return (
					<div ref={menuRef} className="absolute right-0 mt-1 w-52 bg-slate-900 border border-white/10 rounded-2xl shadow-2xl py-1.5 z-40 animate-in fade-in slide-in-from-top-2 duration-200">
						{/* Warning */}
						<button 
							disabled={isAccountDeleted}
							onClick={triggerWarning}
							className={`w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold transition-colors text-left ${
								isAccountDeleted 
									? 'opacity-50 cursor-not-allowed text-slate-400 bg-transparent' 
									: 'text-slate-300 hover:text-amber-400 hover:bg-white/5 cursor-pointer'
							}`}
						>
							<AlertTriangle className="size-4 shrink-0 text-amber-500" />
							<span>Issue Warning</span>
						</button>

						{/* Suspend */}
						<button 
							disabled={isSuspended || isAccountDeleted}
							onClick={() => triggerAction(() => setIsSuspendOpen(true))}
							className={`w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold transition-colors text-left ${
								(isSuspended || isAccountDeleted) 
									? 'opacity-50 cursor-not-allowed text-slate-400 bg-transparent' 
									: 'text-slate-300 hover:text-purple-400 hover:bg-white/5 cursor-pointer'
							}`}
						>
							<Clock className="size-4 shrink-0 text-purple-400" />
							<span>Suspend Account</span>
						</button>

						{/* Block */}
						<button 
							disabled={isBlocked || isAccountDeleted}
							onClick={() => triggerAction(() => setIsBlockOpen(true))}
							className={`w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold transition-colors text-left ${
								(isBlocked || isAccountDeleted) 
									? 'opacity-50 cursor-not-allowed text-slate-400 bg-transparent' 
									: 'text-slate-300 hover:text-orange-400 hover:bg-white/5 cursor-pointer'
							}`}
						>
							<Ban className="size-4 shrink-0 text-orange-400" />
							<span>Temporarily Block</span>
						</button>

						{/* Ban / Unban */}
						<button 
							disabled={isAccountDeleted}
							onClick={() => triggerAction(() => setIsBanOpen(true))}
							className={`w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold transition-colors text-left ${
								isAccountDeleted 
									? 'opacity-50 cursor-not-allowed text-slate-400 bg-transparent' 
									: 'text-slate-300 hover:text-red-400 hover:bg-white/5 cursor-pointer'
							}`}
						>
							<ShieldAlert className="size-4 shrink-0 text-red-500" />
							<span>{user.isBanned ? 'Lift Permanent Ban' : 'Permanently Ban'}</span>
						</button>

						<div className="border-t border-white/5 my-1" />

						{/* Delete */}
						<button 
							disabled={isAccountDeleted}
							onClick={() => triggerAction(() => setIsDeleteOpen(true))}
							className={`w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold transition-colors text-left ${
								isAccountDeleted 
									? 'opacity-50 cursor-not-allowed text-red-500/60 bg-transparent' 
									: 'text-red-500 hover:text-red-400 hover:bg-red-500/10 cursor-pointer'
							}`}
						>
							<Trash2 className="size-4 shrink-0 text-red-500" />
							<span>{isAccountDeleted ? 'Already Deleted' : 'Delete Account'}</span>
						</button>
					</div>
				);
			})()}
		</div>
	);
}
