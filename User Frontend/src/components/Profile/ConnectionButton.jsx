import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserPlus, Clock, MessageSquare, MoreHorizontal, UserMinus, ShieldAlert, Ban } from 'lucide-react';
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
		
		const updateStatus = () => {
			const blockedIds = JSON.parse(localStorage.getItem('aurevia_blocked_user_ids') || '[]');
			if (blockedIds.includes(userId.toString())) {
				setStatus('blocked');
				onStatusChange?.('blocked');
				return;
			}
			const storedStatus = localStorage.getItem(getStatusKey());
			if (storedStatus) {
				setStatus(storedStatus);
				onStatusChange?.(storedStatus);
			} else {
				// Fallback to unified user database status
				const foundProfile = getUserById(userId);
				if (foundProfile) {
					const mapped = foundProfile.connectionStatus === 'synced' ? 'connected' : (foundProfile.connectionStatus === 'pending' ? 'requested' : 'none');
					setStatus(mapped);
					onStatusChange?.(mapped);
				} else {
					setStatus('none');
					onStatusChange?.('none');
				}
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
			localStorage.setItem(getStatusKey(), 'requested');
			setStatus('requested');
			onStatusChange?.('requested');
			addToast?.('Sync request sent!', 'success');
			window.dispatchEvent(new Event('aurevia_connection_change'));
		} catch (err) {
			console.error('Error sending sync request:', err);
			addToast?.('Failed to send request', 'error');
		}
	};

	const handleUnsync = async () => {
		if (currentUser && currentUser.suspendedUntil && new Date(currentUser.suspendedUntil) > new Date()) {
			addToast?.('Your account is suspended. Action disabled.', 'error');
			return;
		}
		try {
			// Call mock response/unsync API
			await api.post('/api/connections/respond', { senderId: userId, action: 'unsync' });
			localStorage.setItem(getStatusKey(), 'none');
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

	const handleBlock = () => {
		localStorage.setItem(getStatusKey(), 'blocked');
		if (userId) {
			const blockedIds = JSON.parse(localStorage.getItem('aurevia_blocked_user_ids') || '[]');
			if (!blockedIds.includes(userId.toString())) {
				blockedIds.push(userId.toString());
				localStorage.setItem('aurevia_blocked_user_ids', JSON.stringify(blockedIds));
			}
		}
		setStatus('none');
		onStatusChange?.('none');
		setShowMenu(false);
		addToast?.('User blocked', 'info');
		window.dispatchEvent(new Event('aurevia_connection_change'));
		window.dispatchEvent(new Event('aurevia_blocked_users_change'));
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

	if (status === 'none') {
		return (
			<button
				onClick={handleSyncRequest}
				className="flex items-center gap-2 px-5 py-2.5 bg-linear-to-r from-cyan-500 to-blue-600 hover:shadow-md hover:brightness-105 text-white text-sm font-semibold rounded-xl transition-all duration-200 cursor-pointer active:scale-95 shadow-xs"
			>
				<UserPlus className="size-4" />
				<span>Sync</span>
			</button>
		);
	}

	if (status === 'requested') {
		return (
			<button
				disabled
				className="flex items-center gap-2 px-5 py-2.5 bg-gray-100 border border-gray-200 text-gray-400 text-sm font-semibold rounded-xl cursor-not-allowed"
			>
				<Clock className="size-4" />
				<span>Requested</span>
			</button>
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
