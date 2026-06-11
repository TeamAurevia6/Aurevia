import { Award, Edit } from 'lucide-react';

export default function SkillsSection({ skills = [], isOwner, onEditClick }) {
	return (
		<div className="bg-white rounded-2xl shadow-sm border border-cyan-200/40 p-6 transition-all duration-300 hover:shadow-md">
			<div className="flex items-center justify-between mb-4">
				<div className="flex items-center gap-2">
					<Award className="size-5 text-cyan-600" />
					<h2 className="text-lg font-bold text-gray-900">Skills</h2>
				</div>
				{isOwner && (
					<button
						onClick={onEditClick}
						className="p-2 rounded-xl text-gray-400 hover:text-cyan-600 hover:bg-cyan-50 transition-all duration-200 cursor-pointer"
						title="Manage Skills"
					>
						<Edit className="size-4" />
					</button>
				)}
			</div>

			{skills.length === 0 ? (
				<div className="text-center py-6 border-2 border-dashed border-gray-100 rounded-xl">
					<p className="text-sm text-gray-400">No skills added yet.</p>
				</div>
			) : (
				<div className="flex flex-wrap gap-2">
					{skills.map((skill, idx) => (
						<span
							key={idx}
							className="px-3.5 py-1.5 text-xs font-semibold bg-linear-to-r from-cyan-500/5 to-blue-500/5 hover:from-cyan-500/10 hover:to-blue-500/10 text-cyan-700 rounded-xl border border-cyan-100/50 shadow-2xs hover:scale-105 transition-all duration-200 cursor-default"
						>
							{skill}
						</span>
					))}
				</div>
			)}
		</div>
	);
}
