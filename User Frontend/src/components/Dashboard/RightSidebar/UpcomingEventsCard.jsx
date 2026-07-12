import { useState, useEffect } from 'react';
import { Calendar, MapPin, Clock, ExternalLink } from 'lucide-react';
import { useNavigate } from "react-router-dom";

import api from '../../../services/api';

/**
 * UpcomingEventsCard — shows upcoming events in the right sidebar.
 * Used for both Student and Alumni roles.
 */
export default function UpcomingEventsCard() {
	const [events, setEvents] = useState([]);
	const [loading, setLoading] = useState(true);
	const navigate = useNavigate();

	useEffect(() => {
		const fetch = async () => {
			try {
				setLoading(true);
				const res = await api.get('/api/events/upcoming');
				setEvents(res.data || []);
			} catch (err) {
				console.error(err);
			} finally {
				setLoading(false);
			}
		};
		fetch();
	}, []);

	if (loading) {
		return (
			<div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 animate-pulse">
				<div className="h-4 bg-gray-200 rounded w-2/3 mb-4" />
				{[1, 2].map((i) => (
					<div key={i} className="mb-3 space-y-2">
						<div className="h-20 bg-gray-100 rounded-xl" />
					</div>
				))}
			</div>
		);
	}

	if (!events.length) {
		return (
			<div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
				{/* Header */}
				<div className="px-5 py-4 border-b border-gray-50">
					<div className="flex items-center gap-2">
						<Calendar className="size-4 text-cyan-500" />
						<h3 className="text-sm font-bold text-gray-900">
							Upcoming Events
						</h3>
					</div>
				</div>

				{/* Empty State */}
				<div className="p-8 text-center flex flex-col items-center justify-center">
					<div className="w-12 h-12 rounded-full bg-cyan-50 flex items-center justify-center text-cyan-500 mb-3">
						<Calendar className="size-5" />
					</div>
					<h4 className="text-xs font-semibold text-gray-700">No Upcoming Events</h4>
					<p className="text-[10px] text-gray-400 mt-1 max-w-[180px] mx-auto leading-relaxed">
						There are no scheduled events at the moment. Stay tuned!
					</p>
				</div>
			</div>
		);
	}

	return (
		<div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
			{/* Header */}
			<div className="px-5 py-4 border-b border-gray-50">
				<div className="flex items-center gap-2">
					<Calendar className="size-4 text-cyan-500" />
					<h3 className="text-sm font-bold text-gray-900">
						Upcoming Events
					</h3>
				</div>
			</div>

			{/* Events list */}
			<div className="p-4 space-y-3">
				{events.map((event) => (
					<div
						key={event.id}
						className="group rounded-xl border bg-gray-100 border-gray-200 overflow-hidden hover:shadow-sm hover:border-cyan-100 transition-all duration-300"
					>
						{/* Banner placeholder */}
						{event.bannerImage ? (
							<img
								src={event.bannerImage}
								alt={event.name}
								className="w-full h-20 object-cover"
							/>
						) : (
							<div className="w-full h-20 bg-gradient-to-br from-cyan-50 via-blue-50 to-indigo-50 flex items-center justify-center">
								<img
									src='/Aurevia.png'
									alt='Aurevia Logo'
									className='h-auto w-30 pt-0.5 float-left mr-2 mb-1'
								/>
							</div>
						)}

						<div className="p-3">
							<h4 className="text-xs font-semibold text-gray-900 truncate group-hover:text-cyan-700 transition-colors">
								{event.name}
							</h4>

							<div className="mt-2 space-y-1">
								<div className="flex items-center gap-1.5">
									<Calendar className="size-3 text-gray-400" />
									<span className="text-[10px] text-gray-500">
										{event.date}
									</span>
								</div>
								<div className="flex items-center gap-1.5">
									<Clock className="size-3 text-gray-400" />
									<span className="text-[10px] text-gray-500">
										{event.time}
									</span>
								</div>
								<div className="flex items-center gap-1.5">
									<MapPin className="size-3 text-gray-400" />
									<span className="text-[10px] text-gray-500 truncate">
										{event.location}
									</span>
								</div>
							</div>

							<button onClick={() => navigate(`/events/${event.id}`)} className="mt-2.5 w-full flex items-center justify-center gap-1.5 py-1.5 text-[10px] font-semibold text-white bg-linear-to-r from-cyan-500 to-blue-600 rounded-lg hover:shadow-md hover:scale-[1.02] transition-all duration-200 cursor-pointer">
								<ExternalLink className="size-3" />
								Join Now
							</button>
						</div>
					</div>
				))}
			</div>
		</div>
	);
}
