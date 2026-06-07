import { useState } from 'react';
import { X, Radio, Link as LinkIcon, AlertCircle } from 'lucide-react';
import { useEvents } from '../../context/EventContext';

export default function LiveEventModal({ event, isOpen, onClose }) {
	const { goLiveEvent, loading } = useEvents();
	const [meetingLink, setMeetingLink] = useState('');
	const [error, setError] = useState('');

	if (!isOpen || !event) return null;

	const validateUrl = (url) => {
		try {
			new URL(url);
			return true;
		} catch {
			return false;
		}
	};

	const handleSubmit = async (e) => {
		e.preventDefault();
		setError('');

		if (!meetingLink.trim()) {
			setError('Meeting link URL cannot be empty');
			return;
		}

		if (!validateUrl(meetingLink)) {
			setError('Please enter a valid URL (e.g. https://meet.google.com/...)');
			return;
		}

		const res = await goLiveEvent(event.id, meetingLink);
		if (res.success) {
			onClose();
		}
	};

	return (
		<div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
			<div className="relative bg-slate-900 border border-white/10 rounded-3xl w-full max-w-md shadow-2xl p-6 animate-in zoom-in-95 duration-200">
				{/* Close Button */}
				<button
					onClick={onClose}
					className="absolute top-4 right-4 p-1 rounded-lg border border-white/10 hover:bg-white/5 text-gray-400 hover:text-white cursor-pointer"
				>
					<X size={16} />
				</button>

				<div className="flex flex-col items-center text-center space-y-4">
					{/* Icon */}
					<div className="h-12 w-12 rounded-full bg-red-650/10 border border-red-500/20 text-red-500 flex items-center justify-center animate-pulse">
						<Radio size={24} />
					</div>

					<div>
						<h3 className="text-lg font-black text-white">Go Live with Event</h3>
						<p className="text-gray-400 text-xs font-semibold mt-1 max-w-xs leading-relaxed">
							You are about to launch "{event.title}" live. Please provide the meeting link URL so students can join.
						</p>
					</div>

					{/* Form */}
					<form onSubmit={handleSubmit} className="w-full space-y-4 pt-2">
						<div className="space-y-1.5 text-left">
							<label className="block text-[10px] font-black uppercase tracking-wider text-gray-300">
								Meeting Link URL
							</label>
							<div className="relative">
								<LinkIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 size-3.5" />
								<input
									type="text"
									value={meetingLink}
									onChange={(e) => {
										setMeetingLink(e.target.value);
										if (error) setError('');
									}}
									placeholder="https://meet.google.com/abc-defg-hij"
									className={`w-full bg-slate-950 border rounded-xl py-2.5 pl-10 pr-4 text-xs font-semibold text-white placeholder:text-gray-650 focus:outline-none ${
										error ? 'border-red-500' : 'border-white/10 focus:border-red-500/50'
									}`}
								/>
							</div>
							{error && (
								<span className="text-[10px] text-red-400 flex items-center gap-1 font-semibold mt-1">
									<AlertCircle size={10} />
									{error}
								</span>
							)}
						</div>

						{/* Action Buttons */}
						<div className="flex gap-2 pt-2">
							<button
								type="button"
								onClick={onClose}
								className="flex-1 py-2.5 rounded-xl border border-white/10 hover:bg-white/5 text-gray-300 hover:text-white text-xs font-bold transition-all cursor-pointer"
							>
								Cancel
							</button>
							<button
								type="submit"
								disabled={loading}
								className="flex-1 py-2.5 rounded-xl bg-linear-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-black text-xs transition-all shadow-lg cursor-pointer"
							>
								{loading ? 'Launching...' : 'Go Live Now'}
							</button>
						</div>
					</form>
				</div>
			</div>
		</div>
	);
}
