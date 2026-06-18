import React from 'react';
import { useNavigate } from 'react-router-dom';
import { GraduationCap, Building2, Users, ArrowRight } from 'lucide-react';

/**
 * BatchCard — Premium Dark Glass Morphic Card
 * 
 * Shows details of eligible outgoing student batches.
 * Features:
 * - bg-slate-800/50 with backdrop blur
 * - border border-white/10
 * - hover scaling (scale-102) and glowing purple border & shadow.
 */
export default function BatchCard({ batch }) {
	const navigate = useNavigate();
	const { batchName, courseDuration, departmentCount, studentCount } = batch;

	const handleCardClick = () => {
		// Navigate to role change details page for this batch
		navigate(`/admin/user-management/role-change/${encodeURIComponent(batchName)}`);
	};

	return (
		<div
			onClick={handleCardClick}
			className="group relative overflow-hidden rounded-2xl border border-white/10 bg-[#0f172a]/40 backdrop-blur-xl p-6 shadow-2xl hover:shadow-[0_0_30px_rgba(168,85,247,0.15)] hover:border-purple-500/30 transition-all duration-300 hover:-translate-y-1 hover:scale-[1.02] cursor-pointer"
		>
			{/* Decorative dynamic background gradient orb */}
			<div className="absolute -right-10 -top-10 w-24 h-24 rounded-full bg-purple-500/10 blur-2xl group-hover:bg-purple-500/20 transition-all duration-300" />
			
			<div className="flex flex-col gap-5">
				{/* Top section: Batch Name and Duration */}
				<div className="flex justify-between items-start">
					<div className="flex items-center gap-3">
						<div className="p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/20 group-hover:border-purple-500/40 transition-colors duration-300">
							<GraduationCap className="w-6 h-6 text-purple-400" />
						</div>
						<div>
							<h3 className="text-lg font-bold text-white tracking-tight group-hover:text-purple-300 transition-colors duration-300">
								Batch {batchName}
							</h3>
							<p className="text-xs text-slate-400 mt-0.5">{courseDuration}</p>
						</div>
					</div>
					
					{/* Small circular arrow link */}
					<div className="w-8 h-8 rounded-full bg-slate-800/60 border border-white/5 flex items-center justify-center text-slate-400 group-hover:text-white group-hover:bg-purple-600 group-hover:border-purple-400/20 transition-all duration-300">
						<ArrowRight className="w-4 h-4 transform group-hover:translate-x-0.5 transition-transform" />
					</div>
				</div>

				{/* Stats grid */}
				<div className="grid grid-cols-2 gap-4 pt-2 border-t border-white/5">
					{/* Departments count */}
					<div className="flex items-center gap-2.5">
						<Building2 className="w-4 h-4 text-slate-400 group-hover:text-purple-400 transition-colors" />
						<div className="min-w-0">
							<p className="text-[10px] text-slate-400 uppercase tracking-wider">Departments</p>
							<p className="text-sm font-semibold text-slate-200">
								{departmentCount} {departmentCount === 1 ? 'Dept' : 'Depts'}
							</p>
						</div>
					</div>

					{/* Students count */}
					<div className="flex items-center gap-2.5">
						<Users className="w-4 h-4 text-slate-400 group-hover:text-purple-400 transition-colors" />
						<div className="min-w-0">
							<p className="text-[10px] text-slate-400 uppercase tracking-wider">Students</p>
							<p className="text-sm font-semibold text-slate-200">
								{studentCount} {studentCount === 1 ? 'Student' : 'Students'}
							</p>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
