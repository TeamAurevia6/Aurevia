import { Briefcase, Edit, Plus, Trash2 } from 'lucide-react';

export default function ExperienceSection({ experiences = [], isOwner, onEditClick }) {
	return (
		<div className="bg-white rounded-2xl shadow-sm border border-cyan-200/40 p-6 transition-all duration-300 hover:shadow-md">
			<div className="flex items-center justify-between mb-5">
				<div className="flex items-center gap-2">
					<Briefcase className="size-5 text-cyan-600" />
					<h2 className="text-lg font-bold text-gray-900">Experience</h2>
				</div>
				{isOwner && (
					<button
						onClick={onEditClick}
						className="p-2 rounded-xl text-cyan-600 bg-cyan-50 hover:bg-cyan-100 transition-all duration-200 cursor-pointer flex items-center gap-1 text-xs font-semibold"
						title="Manage Experience"
					>
						<Plus className="size-3.5" />
						<span>Add / Edit</span>
					</button>
				)}
			</div>

			{experiences.length === 0 ? (
				<div className="text-center py-6 border-2 border-dashed border-gray-100 rounded-xl">
					<p className="text-sm text-gray-400">No experiences listed yet.</p>
				</div>
			) : (
				<div className="space-y-6 relative before:absolute before:top-2 before:bottom-2 before:left-[17px] before:w-0.5 before:bg-gray-100">
					{experiences.map((exp, idx) => (
						<div key={idx} className="flex gap-4 relative group/item">
							{/* Bullet marker */}
							<div className="size-9 rounded-full bg-cyan-50 border-2 border-cyan-100 flex items-center justify-center shrink-0 z-10 text-cyan-600 font-bold text-sm">
								{idx + 1}
							</div>

							{/* Experience card details */}
							<div className="flex-1 bg-gray-50/50 rounded-xl p-4 border border-gray-100/60 hover:bg-gray-50 transition-colors duration-200">
								<div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
									<h3 className="text-sm font-bold text-gray-900">{exp.role}</h3>
									<span className="text-xs font-medium text-gray-500 bg-white px-2.5 py-1 rounded-full border border-gray-100 self-start sm:self-auto shadow-2xs">
										{exp.duration}
									</span>
								</div>
								<p className="text-xs font-semibold text-cyan-700/80 mt-0.5">
									{exp.company}
								</p>
								{exp.description && (
									<p className="text-xs text-gray-600 mt-2 leading-relaxed whitespace-pre-line">
										{exp.description}
									</p>
								)}
							</div>
						</div>
					))}
				</div>
			)}
		</div>
	);
}
