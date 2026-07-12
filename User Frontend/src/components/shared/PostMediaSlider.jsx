import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function PostMediaSlider({ images = [], video = null }) {
	const mediaItems = [];

	if (images && images.length > 0) {
		images.forEach((img) => {
			if (typeof img === 'string') {
				mediaItems.push({ type: 'image', url: img });
			} else if (img && typeof img === 'object') {
				const url = img.preview || img.url || img.image;
				if (url) mediaItems.push({ type: 'image', url });
			}
		});
	}

	if (video) {
		if (typeof video === 'string') {
			mediaItems.push({ type: 'video', url: video });
		} else if (typeof video === 'object') {
			const url = video.preview || video.url || video.video;
			if (url) mediaItems.push({ type: 'video', url });
		}
	}

	const [activeIndex, setActiveIndex] = useState(0);

	if (mediaItems.length === 0) return null;

	const handlePrev = (e) => {
		e.stopPropagation();
		setActiveIndex((prev) => (prev === 0 ? mediaItems.length - 1 : prev - 1));
	};

	const handleNext = (e) => {
		e.stopPropagation();
		setActiveIndex((prev) => (prev === mediaItems.length - 1 ? 0 : prev + 1));
	};

	const currentMedia = mediaItems[activeIndex];

	return (
		<div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-slate-950 flex items-center justify-center group/slider mt-4 shadow-xs border border-cyan-150/10">
			{currentMedia.type === 'image' ? (
				<>
					{/* Blurred backdrop to fill the 16:9 container beautifully without visual cropping */}
					<img
						src={currentMedia.url}
						alt=""
						className="absolute inset-0 w-full h-full object-cover blur-md opacity-30 select-none pointer-events-none"
					/>
					{/* Original/Edited image rendered in its full aspect ratio */}
					<img
						src={currentMedia.url}
						alt={`Slide ${activeIndex + 1}`}
						className="relative z-10 max-w-full max-h-full object-contain transition-all duration-300"
					/>
				</>
			) : (
				<video
					src={currentMedia.url}
					controls
					className="w-full h-full object-contain bg-black"
				/>
			)}

			{mediaItems.length > 1 && (
				<>
					{/* Left Arrow */}
					<button
						type="button"
						onClick={handlePrev}
						className="absolute left-3 z-9999 top-1/2 -translate-y-1/2 flex items-center justify-center w-9 h-9 rounded-full bg-black/60 hover:bg-black/85 text-white opacity-0 group-hover/slider:opacity-100 transition-opacity duration-200 cursor-pointer shadow-md"
					>
						<ChevronLeft className="w-5 h-5" strokeWidth={2.5} />
					</button>

					{/* Right Arrow */}
					<button
						type="button"
						onClick={handleNext}
						className="absolute right-3 z-9999 top-1/2 -translate-y-1/2 flex items-center justify-center w-9 h-9 rounded-full bg-black/60 hover:bg-black/85 text-white opacity-0 group-hover/slider:opacity-100 transition-opacity duration-200 cursor-pointer shadow-md"
					>
						<ChevronRight className="w-5 h-5" strokeWidth={2.5} />
					</button>

					{/* Counter */}
					<div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-black/60 backdrop-blur-xs px-3 py-1 rounded-full text-[11px] font-bold text-white tracking-widest pointer-events-none select-none shadow-sm">
						{activeIndex + 1} / {mediaItems.length}
					</div>
				</>
			)}
		</div>
	);
}
