import { Edit } from 'lucide-react';

export default function AboutSection({ aboutText, isOwner, onEditClick }) {
	return (
		<div className="bg-white rounded-2xl shadow-sm border border-cyan-200/40 p-6 transition-all duration-300 hover:shadow-md">
			<div className="flex items-center justify-between mb-4">
				<h2 className="text-lg font-bold text-gray-900">About Me</h2>
				{isOwner && (
					<button
						onClick={onEditClick}
						className="p-2 rounded-xl text-gray-400 hover:text-cyan-600 hover:bg-cyan-50 transition-all duration-200 cursor-pointer"
						title="Edit About"
					>
						<Edit className="size-4" />
					</button>
				)}
			</div>
			
			<p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">
				{aboutText || "Describe yourself here! Let other members know about your achievements, goals, and interests."}
			</p>
		</div>
	);
}
