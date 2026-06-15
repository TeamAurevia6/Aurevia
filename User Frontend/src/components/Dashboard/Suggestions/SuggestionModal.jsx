import { useState, useEffect } from 'react';
import { Sparkles, X } from 'lucide-react';
import SuggestionCard from './SuggestionCard';
import api from '../../../services/api';

export default function SuggestionModal({
	isOpen,
	onClose,
	role,
	addToast,
}) {
	const [suggestions, setSuggestions] = useState([]);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		if (!isOpen) return;

		const fetchSuggestions = async () => {
			try {
				const url =
					role === 'student'
						? '/api/suggestions/alumni'
						: '/api/suggestions/profiles';

				const res = await api.get(url);
				const userStr = localStorage.getItem('user') || sessionStorage.getItem('user');
				const myId = userStr ? JSON.parse(userStr).id : '';
				const blockedIds = JSON.parse(localStorage.getItem('aurevia_blocked_user_ids') || '[]');
				const filtered = (res.data || []).filter(p => {
					const conn = localStorage.getItem(`aurevia_conn_${myId}_${p.id}`) || p.syncStatus || p.connectionStatus;
					const isClean = !conn || conn === 'none';
					return !blockedIds.includes(p.id.toString()) && isClean;
				});
				setSuggestions(filtered);
			} catch (error) {
				console.error('Failed to fetch suggestions:', error);
			} finally {
				setLoading(false);
			}
		};

		setLoading(true);
		fetchSuggestions();

		window.addEventListener('aurevia_connection_change', fetchSuggestions);
		return () => {
			window.removeEventListener('aurevia_connection_change', fetchSuggestions);
		};
	}, [isOpen, role]);

	useEffect(() => {
		if (isOpen) {
			document.body.style.overflow = 'hidden';
		}

		return () => {
			document.body.style.overflow = '';
		};
	}, [isOpen]);

	if (!isOpen) return null;

	const handleSync = async (userId) => {
		try {
			await api.post('/api/connections/request', { userId });
		} catch {
			addToast?.('Failed to send sync request', 'error');
		}
	};

	return (
		<div className="fixed inset-0 z-100 flex items-center justify-center">
			{/* Backdrop */}
			<div
				className="absolute inset-0 bg-black/50 backdrop-blur-sm"
				onClick={onClose}
			/>

			{/* Modal */}
			<div className="relative w-full max-w-7xl h-[90vh] mx-4 bg-linear-to-br from-[#83c8f5] via-[#eff4f9] to-[#83c8f5] rounded-3xl shadow-2xl flex flex-col overflow-hidden">
				{/* Header */}
				<div className="flex items-center justify-between px-8 py-5 border-b border-gray-100 shrink-0">
					<div>
						<div className="flex items-center gap-2">
							<Sparkles className="size-5 text-sky-800" />
							<h2 className="text-2xl font-bold text-gray-900">
							{role === 'student'
								? 'Suggested Alumni'
								: 'Suggested Profiles'}
							</h2>
						</div>

						<p className="text-sm text-gray-500 mt-1">
							People you may want to connect with
						</p>
					</div>

					<button
						onClick={onClose}
						className="p-2 rounded-xl hover:bg-gray-100 transition-colors cursor-pointer"
					>
						<X className="size-5 text-gray-500" />
					</button>
				</div>

				{/* Content */}
				<div className="flex-1 overflow-y-auto p-8">
					{loading ? (
						<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 items-stretch">
							{Array.from({ length: 8 }).map((_, index) => (
								<div
									key={index}
									className="bg-gray-50 rounded-3xl p-6 animate-pulse min-h-107.5 flex flex-col"
								>
									<div className="w-20 h-20 rounded-full bg-gray-200 mx-auto" />

									<div className="h-4 bg-gray-200 rounded w-2/3 mx-auto mt-4" />

									<div className="h-3 bg-gray-100 rounded w-1/2 mx-auto mt-3" />

									<div className="flex gap-2 justify-center mt-4">
										<div className="h-6 w-16 rounded-full bg-gray-100" />
										<div className="h-6 w-16 rounded-full bg-gray-100" />
									</div>

									<div className="mt-auto pt-6">
										<div className="h-11 rounded-xl bg-gray-200 w-full" />
										<div className="h-5 bg-gray-100 rounded w-2/3 mx-auto mt-4" />
									</div>
								</div>
							))}
						</div>
					) : suggestions.length > 0 ? (
						<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 items-stretch">
							{suggestions.map((profile) => (
								<div key={profile.id} className="h-full">
									<SuggestionCard
										profile={profile}
										onSync={handleSync}
										addToast={addToast}
									/>
								</div>
							))}
						</div>
					) : (
						<div className="flex items-center justify-center h-full">
							<div className="text-center">
								<h3 className="text-lg font-semibold text-gray-700">
									No suggestions found
								</h3>

								<p className="text-sm text-gray-500 mt-2">
									Check back later for new recommendations.
								</p>
							</div>
						</div>
					)}
				</div>
			</div>
		</div>
	);
}