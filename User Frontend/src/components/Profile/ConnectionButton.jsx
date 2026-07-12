import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserPlus, Clock, MessageSquare, MoreHorizontal, UserMinus, ShieldAlert, Ban, Check, X } from 'lucide-react';
import api from '../../services/api';
import { getUserById } from '../../utils/selectors';
import ReportReasonModal from '../shared/ReportReasonModal';

export default function ConnectionButton({ userId, currentUser, addToast, onStatusChange }) {
	const navigate = useNavigate();
	const [status, setStatus] = useState('none'); // 'none' | 'requested' | 'connected'
	const [showMenu, setShowMenu] = useState(false);
	const [isReportModalOpen, setIsReportModalOpen] = useState(false);
	const menuRef = useRef(null);

	const handleReportSubmit = async (reason) => {
		try {
			await api.post(`/api/users/${userId}/report`, { reason });
			addToast?.('User reported successfully', 'info');
		} catch (err) {
			addToast?.('Failed to report user', 'error');
		}
	};

	const getStatusKey = () => `aurevia_conn_${currentUser?.id}_${userId}`;

	useEffect(() => {
		if (!currentUser || !userId) return;
		
		const updateStatus = async () => {
			try {
				const res = await api.get(`/api/profile/${userId}`);
				if (res.data) {
					const foundStatus = res.data.connectionStatus;
					const mapped = foundStatus === 'synced' || foundStatus === 'connected'
						? 'connected'
						: (foundStatus === 'incoming' ? 'incoming' : (foundStatus === 'pending' || foundStatus === 'requested' ? 'requested' : foundStatus === 'blocked' ? 'blocked' : 'none'));
					setStatus(mapped);
					onStatusChange?.(mapped);
				}
			} catch (e) {
				console.error("Failed to update status from DB in ConnectionButton:", e);
			}
		};

		updateStatus();

		window.addEventListener('aurevia_connection_change', updateStatus);
		return () => {
			window.removeEventListener('aurevia_connection_change', updateStatus);
		};
	}, [userId, currentUser]);

	useEffect(() => {
		const handleOutsideClick = (e) => {
			if (menuRef.current && !menuRef.current.contains(e.target)) {
				setShowMenu(false);
			}
		};
		if (showMenu) document.addEventListener('mousedown', handleOutsideClick);
		return () => document.removeEventListener('mousedown', handleOutsideClick);
	}, [showMenu]);

	const handleSyncRequest = async () => {
		if (currentUser && currentUser.suspendedUntil && new Date(currentUser.suspendedUntil) > new Date()) {
			addToast?.('Your account is suspended. Action disabled.', 'error');
			return;
		}
		try {
			await api.post('/api/connections/request', { receiverId: userId });
			setStatus('requested');
			onStatusChange?.('requested');
			addToast?.('Sync request sent!', 'success');
			window.dispatchEvent(new Event('aurevia_connection_change'));
		} catch (err) {
			console.error('Error sending sync request:', err);
			const errMsg = err.response?.data?.message || '';
			if (errMsg.includes('already sent you a sync request')) {
				addToast?.(errMsg, 'info');
			} else {
				addToast?.('Failed to send request', 'error');
			}
		}
	};

	const handleUnsync = async () => {
		if (currentUser && currentUser.suspendedUntil && new Date(currentUser.suspendedUntil) > new Date()) {
			addToast?.('Your account is suspended. Action disabled.', 'error');
			return;
		}
		try {
			await api.post('/api/connections/respond', { senderId: userId, action: 'unsync' });
			setStatus('none');
			onStatusChange?.('none');
			setShowMenu(false);
			addToast?.('Unsynced successfully', 'info');
			window.dispatchEvent(new Event('aurevia_connection_change'));
		} catch (err) {
			console.error('Error unsyncing:', err);
			addToast?.('Failed to unsync', 'error');
		}
	};

	const handleReport = () => {
		setIsReportModalOpen(true);
		setShowMenu(false);
	};

	const handleBlock = async () => {
		try {
			await api.post('/api/connections/respond', { senderId: userId, action: 'block' });
			setStatus('blocked');
			onStatusChange?.('blocked');
			setShowMenu(false);
			addToast?.('User blocked', 'info');
			window.dispatchEvent(new Event('aurevia_connection_change'));
			window.dispatchEvent(new Event('aurevia_blocked_users_change'));
		} catch (err) {
			console.error("Failed to block user:", err);
			addToast?.('Failed to block user', 'error');
		}
	};

	const handleAccept = async () => {
		if (currentUser && currentUser.suspendedUntil && new Date(currentUser.suspendedUntil) > new Date()) {
			addToast?.('Your account is suspended. Action disabled.', 'error');
			return;
		}
		try {
			await api.post('/api/connections/respond', { senderId: userId, action: 'accept' });
			setStatus('connected');
			onStatusChange?.('connected');
			addToast?.('Sync request accepted!', 'success');
			window.dispatchEvent(new Event('aurevia_connection_change'));
		} catch (err) {
			console.error('Error accepting request:', err);
			addToast?.('Failed to accept request', 'error');
		}
	};

	const handleDecline = async () => {
		if (currentUser && currentUser.suspendedUntil && new Date(currentUser.suspendedUntil) > new Date()) {
			addToast?.('Your account is suspended. Action disabled.', 'error');
			return;
		}
		try {
			await api.post('/api/connections/respond', { senderId: userId, action: 'reject' });
			setStatus('none');
			onStatusChange?.('none');
			addToast?.('Sync request declined', 'info');
			window.dispatchEvent(new Event('aurevia_connection_change'));
		} catch (err) {
			console.error('Error declining request:', err);
			addToast?.('Failed to decline request', 'error');
		}
	};

	if (status === 'blocked') {
		return (
			<div className="flex items-center gap-2">
				<button
					disabled
					className="flex items-center gap-2 px-5 py-2.5 bg-gray-150 border border-gray-200 text-gray-400 text-sm font-semibold rounded-xl cursor-not-allowed"
				>
					<UserPlus className="size-4" />
					<span>Sync</span>
				</button>
				<button
					disabled
					className="flex items-center gap-2 px-5 py-2.5 bg-gray-150 border border-gray-200 text-gray-400 text-sm font-semibold rounded-xl cursor-not-allowed"
				>
					<MessageSquare className="size-4" />
					<span>Message</span>
				</button>
			</div>
		);
	}

	if (status === 'incoming') {
		return (
			<>
				<div className="flex items-center gap-2 relative" ref={menuRef}>
					<button
						onClick={handleAccept}
						className="flex items-center gap-2 px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-semibold rounded-xl transition-all duration-200 cursor-pointer active:scale-95 shadow-xs"
					>
						<Check className="size-4" />
						<span>Accept</span>
					</button>
					<button
						onClick={handleDecline}
						className="flex items-center gap-2 px-5 py-2.5 bg-red-50 hover:bg-red-100 text-red-500 border border-red-200 text-sm font-semibold rounded-xl transition-all duration-200 cursor-pointer active:scale-95"
					>
						<X className="size-4" />
						<span>Decline</span>
					</button>

					<button
						onClick={() => setShowMenu(!showMenu)}
						className="p-2.5 rounded-xl border border-gray-200 bg-white text-gray-500 hover:bg-gray-50 hover:text-gray-700 transition-all cursor-pointer active:scale-95 shadow-2xs"
						aria-label="Connection options"
					>
						<MoreHorizontal className="size-4.5" />
					</button>

					{showMenu && (
						<div className="absolute right-0 top-full mt-2 w-44 bg-white rounded-xl shadow-lg border border-gray-100 py-1.5 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
							<button
								onClick={handleReport}
								className="w-full flex items-center gap-2.5 px-4 py-2 text-xs text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer text-left font-medium"
							>
								<ShieldAlert className="size-4 text-gray-400" />
								<span>Report</span>
							</button>
							<button
								onClick={handleBlock}
								className="w-full flex items-center gap-2.5 px-4 py-2 text-xs text-red-500 hover:bg-red-50 transition-colors cursor-pointer text-left font-medium border-t border-gray-50"
							>
								<Ban className="size-4 text-red-400" />
								<span>Block</span>
							</button>
						</div>
					)}
				</div>
				<ReportReasonModal 
					isOpen={isReportModalOpen}
					onClose={() => setIsReportModalOpen(false)}
					onSubmit={handleReportSubmit}
					title="Report Profile"
				/>
			</>
		);
	}

	if (status === 'none') {
		return (
			<>
				<div className="flex items-center gap-2 relative" ref={menuRef}>
					<button
						onClick={handleSyncRequest}
						className="flex items-center gap-2 px-5 py-2.5 bg-linear-to-r from-cyan-500 to-blue-600 hover:shadow-md hover:brightness-105 text-white text-sm font-semibold rounded-xl transition-all duration-200 cursor-pointer active:scale-95 shadow-xs"
					>
						<UserPlus className="size-4" />
						<span>Sync</span>
					</button>

					<button
						onClick={() => setShowMenu(!showMenu)}
						className="p-2.5 rounded-xl border border-gray-200 bg-white text-gray-500 hover:bg-gray-50 hover:text-gray-700 transition-all cursor-pointer active:scale-95 shadow-2xs"
						aria-label="Connection options"
					>
						<MoreHorizontal className="size-4.5" />
					</button>

					{showMenu && (
						<div className="absolute right-0 top-full mt-2 w-44 bg-white rounded-xl shadow-lg border border-gray-100 py-1.5 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
							<button
								onClick={handleReport}
								className="w-full flex items-center gap-2.5 px-4 py-2 text-xs text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer text-left font-medium"
							>
								<ShieldAlert className="size-4 text-gray-400" />
								<span>Report</span>
							</button>
							<button
								onClick={handleBlock}
								className="w-full flex items-center gap-2.5 px-4 py-2 text-xs text-red-500 hover:bg-red-50 transition-colors cursor-pointer text-left font-medium border-t border-gray-50"
							>
								<Ban className="size-4 text-red-400" />
								<span>Block</span>
							</button>
						</div>
					)}
				</div>
				<ReportReasonModal 
					isOpen={isReportModalOpen}
					onClose={() => setIsReportModalOpen(false)}
					onSubmit={handleReportSubmit}
					title="Report Profile"
				/>
			</>
		);
	}

	if (status === 'requested') {
		return (
			<>
				<div className="flex items-center gap-2 relative" ref={menuRef}>
					<button
						disabled
						className="flex items-center gap-2 px-5 py-2.5 bg-gray-100 border border-gray-200 text-gray-400 text-sm font-semibold rounded-xl cursor-not-allowed"
					>
						<Clock className="size-4" />
						<span>Requested</span>
					</button>

					<button
						onClick={() => setShowMenu(!showMenu)}
						className="p-2.5 rounded-xl border border-gray-200 bg-white text-gray-500 hover:bg-gray-50 hover:text-gray-700 transition-all cursor-pointer active:scale-95 shadow-2xs"
						aria-label="Connection options"
					>
						<MoreHorizontal className="size-4.5" />
					</button>

					{showMenu && (
						<div className="absolute right-0 top-full mt-2 w-44 bg-white rounded-xl shadow-lg border border-gray-100 py-1.5 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
							<button
								onClick={handleReport}
								className="w-full flex items-center gap-2.5 px-4 py-2 text-xs text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer text-left font-medium"
							>
								<ShieldAlert className="size-4 text-gray-400" />
								<span>Report</span>
							</button>
							<button
								onClick={handleBlock}
								className="w-full flex items-center gap-2.5 px-4 py-2 text-xs text-red-500 hover:bg-red-50 transition-colors cursor-pointer text-left font-medium border-t border-gray-50"
							>
								<Ban className="size-4 text-red-400" />
								<span>Block</span>
							</button>
						</div>
					)}
				</div>
				<ReportReasonModal 
					isOpen={isReportModalOpen}
					onClose={() => setIsReportModalOpen(false)}
					onSubmit={handleReportSubmit}
					title="Report Profile"
				/>
			</>
		);
	}

	if (status === 'connected') {
		return (
			<>
				<div className="flex items-center gap-2 relative" ref={menuRef}>
					<button
						onClick={() => navigate(`/chat?userId=${userId}`)}
						className="flex items-center gap-2 px-5 py-2.5 bg-linear-to-r from-cyan-500 to-blue-600 hover:shadow-md hover:brightness-105 text-white text-sm font-semibold rounded-xl transition-all duration-200 cursor-pointer active:scale-95 shadow-xs"
					>
						<MessageSquare className="size-4" />
						<span>Message</span>
					</button>
					
					<button
						onClick={() => setShowMenu(!showMenu)}
						className="p-2.5 rounded-xl border border-gray-200 bg-white text-gray-500 hover:bg-gray-50 hover:text-gray-700 transition-all cursor-pointer active:scale-95 shadow-2xs"
						aria-label="Connection options"
					>
						<MoreHorizontal className="size-4.5" />
					</button>

					{showMenu && (
						<div className="absolute right-0 top-full mt-2 w-44 bg-white rounded-xl shadow-lg border border-gray-100 py-1.5 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
							<button
								onClick={handleUnsync}
								className="w-full flex items-center gap-2.5 px-4 py-2 text-xs text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer text-left font-medium"
							>
								<UserMinus className="size-4 text-gray-400" />
								<span>Unsync</span>
							</button>
							<button
								onClick={handleReport}
								className="w-full flex items-center gap-2.5 px-4 py-2 text-xs text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer text-left font-medium"
							>
								<ShieldAlert className="size-4 text-gray-400" />
								<span>Report</span>
							</button>
							<button
								onClick={handleBlock}
								className="w-full flex items-center gap-2.5 px-4 py-2 text-xs text-red-500 hover:bg-red-50 transition-colors cursor-pointer text-left font-medium border-t border-gray-50"
							>
								<Ban className="size-4 text-red-400" />
								<span>Block</span>
							</button>
						</div>
					)}
				</div>
				<ReportReasonModal 
					isOpen={isReportModalOpen}
					onClose={() => setIsReportModalOpen(false)}
					onSubmit={handleReportSubmit}
					title="Report Profile"
				/>
			</>
		);
	}

	return null;
}
