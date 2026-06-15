import { useState, useEffect } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation } from 'swiper/modules';
import {
	ChevronLeft,
	ChevronRight,
	Sparkles,
} from 'lucide-react';

import SuggestionCard from './SuggestionCard';
import SuggestionModal from './SuggestionModal';
import api from '../../../services/api';

import 'swiper/css';
import 'swiper/css/navigation';

export default function ProfileSuggestionCarousel({ addToast }) {
	const [suggestions, setSuggestions] = useState([]);
	const [loading, setLoading] = useState(true);
	const [showModal, setShowModal] = useState(false);

	useEffect(() => {
		const fetchSuggestions = async () => {
			try {
				const res = await api.get('/api/suggestions/profiles');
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
				console.error('Failed to fetch profile suggestions:', error);
			} finally {
				setLoading(false);
			}
		};

		fetchSuggestions();

		window.addEventListener('aurevia_connection_change', fetchSuggestions);
		return () => {
			window.removeEventListener('aurevia_connection_change', fetchSuggestions);
		};
	}, []);

	const handleSync = async (userId) => {
		try {
			await api.post('/api/connections/request', { userId });
		} catch {
			addToast?.('Failed to send sync request', 'error');
		}
	};

	if (loading) {
		return (
			<div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 overflow-hidden">
				<div className="flex items-center justify-between mb-6">
					<div className="h-5 bg-gray-200 rounded w-48 animate-pulse" />
					<div className="h-5 bg-gray-200 rounded w-20 animate-pulse" />
				</div>

				<div className="flex gap-6 overflow-hidden">
					{Array.from({ length: 4 }).map((_, index) => (
						<div
							key={index}
							className="w-60 h-102.5 bg-gray-100 rounded-3xl animate-pulse shrink-0"
						/>
					))}
				</div>
			</div>
		);
	}

	if (!suggestions.length) return null;

	return (
		<>
			<div className="bg-white/70 backdrop-blur-xl rounded-3xl shadow-sm border border-gray-100 p-6 overflow-hidden">
				{/* Header */}
				<div className="flex items-center justify-between mb-6">
					<div className="flex items-center gap-2">
						<Sparkles className="size-5 text-sky-500" />

						<h3 className="text-lg font-bold text-gray-900">
							People You May Know
						</h3>
					</div>

					<div className="flex items-center gap-4">
						<button
							onClick={() => setShowModal(true)}
							className="text-sm font-semibold text-sky-600 hover:text-sky-700 transition-colors cursor-pointer"
						>
							View All
						</button>

						<div className="flex items-center gap-2">
							<button
								className="profile-swiper-prev w-9 h-9 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-100 transition cursor-pointer disabled:cursor-not-allowed"
								aria-label="Previous"
							>
								<ChevronLeft className="size-4 text-gray-600" />
							</button>

							<button
								className="profile-swiper-next w-9 h-9 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-100 transition cursor-pointer disabled:cursor-not-allowed"
								aria-label="Next"
							>
								<ChevronRight className="size-4 text-gray-600" />
							</button>
						</div>
					</div>
				</div>

				{/* Carousel */}
				<Swiper
					modules={[Navigation]}
					spaceBetween={24}
					slidesPerView="auto"
					navigation={{
						prevEl: '.profile-swiper-prev',
						nextEl: '.profile-swiper-next',
					}}
					className="px-6" 
				>
					{suggestions.map((profile) => (
						<SwiperSlide
							key={profile.id}
							className="w-60!"
						>
							<SuggestionCard
								profile={profile}
								onSync={handleSync}
								addToast={addToast}
								compact
							/>
						</SwiperSlide>
					))}
				</Swiper>
			</div>

			{/* View All Modal */}
			<SuggestionModal
				isOpen={showModal}
				onClose={() => setShowModal(false)}
				role="alumni"
				addToast={addToast}
			/>
		</>
	);
}