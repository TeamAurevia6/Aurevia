
import { ArrowLeft } from 'lucide-react';
export default function CreatePostHeader({
	onBack,
}) {


	return (
		<div className="relative bg-white/45 backdrop-blur-xl border border-white/40 rounded-2xl p-5 sm:p-6 shadow-sm flex items-center justify-between gap-4">
			{/* Back Button */}
			<button
				onClick={onBack}
				className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-100 bg-white text-[#5B2D91] shadow-sm transition-all duration-300 hover:border-cyan-200 hover:bg-cyan-50 hover:shadow-md active:scale-95"
				aria-label="Go back"
			>
				<ArrowLeft className="h-4.5 w-4.5" strokeWidth={2} />
			</button>

			{/* Title */}
			<div className="flex-1 text-center">
				<h1 className="bg-linear-to-r from-[#5B2D91] via-[#4F7DF3] to-[#34D6E8] bg-clip-text text-4xl font-bold flex justify-center gap-2">
					Create
					<span className="text-transparent bg-clip-text bg-linear-to-r from-cyan-600 to-blue-600">
						Post
					</span>
				</h1>

				<p className="mt-1 text-xl text-gray-600">
					Share your thoughts with the community
				</p>
			</div>


		</div>
	);
}