import { useState, useEffect } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation } from 'swiper/modules';
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import SuggestionCard from './SuggestionCard';
import SuggestionModal from './SuggestionModal';
import api from '../../../services/api';

import 'swiper/css';
import 'swiper/css/navigation';

export default function AlumniSuggestionCarousel({ addToast }) {
	const [suggestions, setSuggestions] = useState([]);
	const [loading, setLoading] = useState(true);
	const [showModal, setShowModal] = useState(false);

	useEffect(() => {
		const fetchSuggestions = async () => {
			try {
				const res = await api.get('/api/suggestions/alumni');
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
				console.error('Failed to fetch alumni suggestions:', error);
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
			<div className='bg-white rounded-3xl shadow-sm border border-gray-100 p-6 '>
				<div className='h-4 rounded w-1/3 mb-6 animate-pulse bg-white/70 backdrop-blur-xl border-cyan-200/40 shadow-sm hover:bg-white/80 hover:shadow-lg' />

				<div className='flex gap-6 overflow-hidden'>
					{[1, 2, 3, 4].map((item) => (
						<div
							key={item}
							className='w-60 h-102.5 rounded-3xl bg-gray-100 animate-pulse shrink-0'
						/>
					))}
				</div>
			</div>
		);
	}

	if (!suggestions.length) return null;

	return (
		<>
			<div className=" bg-white/70 backdrop-blur-xl rounded-3xl shadow-sm border border-gray-100 p-6 overflow-hidden">
				{/* Header */}
				<div className="flex items-center justify-between mb-6">
					<div className="flex items-center gap-2">
						<Sparkles className="size-5 text-sky-500" />

						<h3 className="text-lg font-bold text-gray-900">
							People You May Know
						</h3>
					</div>

					<div className="flex items-center gap-3">
						<button
							onClick={() => setShowModal(true)}
							className="text-sm font-semibold text-sky-600 hover:text-sky-700 transition-colors cursor-pointer"
						>
							View All
						</button>

						<div className="flex items-center gap-1">
							<button
								className="alumni-swiper-prev p-2 rounded-xl border border-gray-200 hover:bg-gray-50 transition-colors cursor-pointer disabled:cursor-not-allowed"
								aria-label="Previous"
							>
								<ChevronLeft className="size-4 text-gray-600" />
							</button>

							<button
								className="alumni-swiper-next p-2 rounded-xl border border-gray-200 hover:bg-gray-50 transition-colors cursor-pointer disabled:cursor-not-allowed"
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
						prevEl: '.alumni-swiper-prev',
						nextEl: '.alumni-swiper-next',
					}}
					className="px-6"
				>
					{suggestions.map((profile) => (
						<SwiperSlide
							key={profile.id}
							className="w-[240px]!"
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

			<SuggestionModal
				isOpen={showModal}
				onClose={() => setShowModal(false)}
				role="student"
				addToast={addToast}
			/>
		</>
	);
}