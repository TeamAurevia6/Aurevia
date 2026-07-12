import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, ChevronRight, CheckCircle, Clock } from 'lucide-react';
import api from '../../../services/api';
import { isEventEnded } from '../../../lib/eventHelpers';

/**
 * MyEventsPreview — Alumni only. Shows up to 3 events with status badges.
 * Links to /events/my for full view.
 */
export default function MyEventsPreview() {
	const [events, setEvents] = useState([]);
	const [loading, setLoading] = useState(true);
	const navigate = useNavigate();

	useEffect(() => {
		const fetch = async () => {
			try {
				setLoading(true);
				const res = await api.get('/api/events/my');
				const approved = (res.data || []).filter((e) => 
					e.status === 'approved' && 
					!e.isLive && 
					e.status !== 'live' && 
					!isEventEnded(e)
				);
				setEvents(approved.slice(0, 3));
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
				<div className="h-4 bg-gray-200 rounded w-1/2 mb-4" />
				{[1, 2].map((i) => (
					<div key={i} className="h-10 bg-gray-100 rounded-lg mb-2" />
				))}
			</div>
		);
	}

	if (!events.length) {
		return (
			<div className="bg-white/70 backdrop-blur-xl rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
				{/* Header */}
				<div className="px-5 py-4 border-b border-gray-50">
					<div className="flex items-center gap-2">
						<Calendar className="size-4 text-indigo-500" />
						<h3 className="text-sm font-bold text-gray-900">My Events</h3>
					</div>
				</div>

				{/* Empty State */}
				<div className="p-8 text-center flex flex-col items-center justify-center">
					<div className="w-12 h-12 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-500 mb-3">
						<Calendar className="size-5" />
					</div>
					<h4 className="text-xs font-semibold text-gray-700">No Events Created</h4>
					<p className="text-[10px] text-gray-400 mt-1 max-w-[180px] mx-auto leading-relaxed mb-4">
						You haven't created any events yet. Organize one today!
					</p>
					<button
						onClick={() => navigate('/create-event')}
						className="w-full py-2 text-xs font-semibold text-white bg-linear-to-r from-indigo-500 to-purple-600 rounded-lg hover:shadow-md hover:scale-[1.02] transition-all duration-200 cursor-pointer"
					>
						Create Event
					</button>
				</div>
			</div>
		);
	}

	return (
		<div className="bg-white/70 backdrop-blur-xl rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
			{/* Header */}
			<div className="px-5 py-4 border-b border-gray-50">
				<div className="flex items-center gap-2">
					<Calendar className="size-4 text-indigo-500" />
					<h3 className="text-sm font-bold text-gray-900">My Events</h3>
				</div>
			</div>

			{/* Event list */}
			<div className="p-4 space-y-2">
				{events.map((event) => (
					<div
						key={event.id}
						className="flex items-center justify-between p-3 rounded-xl bg-gray-50/80 hover:bg-gray-100/80 transition-colors group"
					>
						<div className="min-w-0 flex-1">
							<p className="text-xs font-semibold text-gray-900 truncate">
								{event.name}
							</p>
						</div>

						{/* Status badge */}
						<span
							className={`ml-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold shrink-0 ${
								event.status === 'approved'
									? 'bg-emerald-50 text-emerald-600'
									: 'bg-amber-50 text-amber-600'
							}`}
						>
							{event.status === 'approved' ? (
								<CheckCircle className="size-3" />
							) : (
								<Clock className="size-3" />
							)}
							{event.status === 'approved' ? 'Approved' : 'Pending'}
						</span>
					</div>
				))}
			</div>

			{/* Other Events link */}
			<div className="px-4 pb-4">
				<button
					onClick={() => navigate('/events/my')}
					className="w-full flex items-center justify-center gap-1 py-2 text-xs font-semibold text-cyan-600 bg-cyan-50/80 rounded-lg hover:bg-cyan-100/80 transition-colors cursor-pointer"
				>
					Other Events
					<ChevronRight className="size-3.5" />
				</button>
			</div>
		</div>
	);
}
