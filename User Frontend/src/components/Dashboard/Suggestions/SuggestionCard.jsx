import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
	UserPlus,
	Check,
	Users,
	ExternalLink,
	Clock,
} from 'lucide-react';
import { getCurrentUser } from '../../../services/authService';
import { toast } from 'sonner';
import api from '../../../services/api';

export default function SuggestionCard({
	profile,
	onSync,
	addToast,
	compact = false,
}) {
	const navigate = useNavigate();
	const [synced, setSynced] = useState(false);

	const handleSync = async () => {
		const currentUser = getCurrentUser();
		if (currentUser && currentUser.suspendedUntil && new Date(currentUser.suspendedUntil) > new Date()) {
			if (addToast) addToast('Your account is suspended. Action disabled.', 'error');
			else toast.error('Your account is suspended. Action disabled.');
			return;
		}
		try {
			await api.post('/api/connections/request', { receiverId: profile.id });
			setSynced(true);
			onSync?.(profile.id);
			addToast?.('Sync request sent!', 'success');
			window.dispatchEvent(new Event('aurevia_connection_change'));
		} catch (err) {
			console.error('Failed to send sync request:', err);
			const errMsg = err.response?.data?.message || '';
			if (errMsg.includes('already sent you a sync request')) {
				if (addToast) addToast(errMsg, 'info');
				else toast.info(errMsg);
			} else {
				if (addToast) addToast('Failed to send request', 'error');
				else toast.error('Failed to send request');
			}
		}
	};

	const initials = profile.name
		? profile.name
			.split(' ')
			.map((w) => w[0])
			.join('')
			.slice(0, 2)
		: '?';

	return (
		<div
			className={`
				bg-gray-200/30 rounded-2xl border border-gray-200 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300
				${compact ? 'w-60 min-w-60' : 'w-full'}
				h-80 p-4 flex flex-col items-center text-center
			`}
		>
			{/* Avatar */}
			<div className="relative">
				{profile.avatar ? (
					<img
						src={profile.avatar}
						alt={profile.name}
						className="w-15 h-15 rounded-full object-cover border-4 border-white shadow-md"
					/>
				) : (
					<div className="w-15 h-15 rounded-full bg-linear-to-br from-cyan-400 to-blue-600 flex items-center justify-center text-white text-xl font-bold shadow-md">
						{initials}
					</div>
				)}

				{profile.role === 'alumni' && (
					<div className="absolute -bottom-2 -right-2 bg-sky-500 text-white text-[8px] font-bold p-2 rounded-full border-2 border-white shadow-sm">
						ALUM
					</div>
				)}
			</div>

			{/* Name & Designation */}
			<div className="mt-5 h-18 flex flex-col justify-start">
				<h3 className="text-xl font-bold text-gray-900 line-clamp-1">
					{profile.name}
				</h3>

				<p className="text-sm text-gray-500 mt-1 line-clamp-2">
					{profile.designation || 'Professional'}
				</p>
			</div>

			{/* Skills */}
			<div className="h-6 flex flex-wrap justify-center items-start gap-1 mt-3 overflow-hidden">
				{profile.skills?.slice(0, 2).map((skill) => (
					<span
						key={skill}
						className="px-3 py-1 text-xs font-medium bg-gray-100 text-gray-700 rounded-full"
					>
						{skill}
					</span>
				))}
			</div>

			{/* Mutual Connections */}
			<div className="flex items-center gap-2 mt-5 h-4">
				<Users className="size-4 text-sky-500" />

				<span className="text-sm text-gray-500">
					{profile.mutualConnections || 0} mutuals
				</span>
			</div>

			{/* Push buttons to bottom */}
			<div className="mt-3 w-full pt-3">
				{synced ? (
					<button
						disabled
						className="w-full h-11 rounded-2xl bg-amber-50 text-amber-600 font-semibold flex items-center justify-center gap-2 animate-pulse"
					>
						<Clock className="size-4" />
						Pending
					</button>
				) : (
					<button
						onClick={handleSync}
						className="w-full h-11 rounded-2xl bg-sky-500 hover:bg-sky-600 text-white font-semibold flex items-center justify-center gap-2 transition-all duration-200 cursor-pointer"
					>
						<UserPlus className="size-4" />
						Sync
					</button>
				)}

				<button
					onClick={() => navigate(`/profile/${profile.id}`)}
					className="w-full mt-4 flex items-center justify-center gap-2 text-sm font-semibold text-gray-500 hover:text-sky-600 transition-colors cursor-pointer"
				>
					View Profile
					<ExternalLink className="size-4" />
				</button>
			</div>
		</div>
	);
}