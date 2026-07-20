import { useModeration } from '../../context/ModerationContext';
import UserActionDropdown from './UserActionDropdown';
import { GraduationCap, Award, AlertTriangle, User, Search } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';

const getInitials = (name) => {
	if (!name) return 'A';
	const parts = name.trim().split(/\s+/);
	if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
	return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

export default function UserTable({ highlightedUserId }) {
	const { filteredUsers, loading, hasMore: contextHasMore, handleShowMore, page } = useModeration();
	const [openDropdownUserId, setOpenDropdownUserId] = useState(null);
	const rowRefs = useRef({});

	useEffect(() => {
		if (highlightedUserId && rowRefs.current[highlightedUserId]) {
			// Scroll to highlighted row
			rowRefs.current[highlightedUserId].scrollIntoView({
				behavior: 'smooth',
				block: 'center',
			});
		}
	}, [highlightedUserId, filteredUsers]);

	const getReportStyle = (count) => {
		if (count === 0) return 'text-emerald-400 bg-emerald-500/5 border border-emerald-500/10';
		if (count <= 3) return 'text-amber-400 bg-amber-500/5 border border-amber-500/10';
		return 'text-red-400 bg-red-500/5 border border-red-500/10';
	};

	const getUserStatusInfo = (user) => {
		if (user.isDeleted) {
			return { label: 'Deleted', style: 'bg-red-500/10 text-red-500 border border-red-500/25' };
		}
		if (user.isBanned) {
			return { label: 'Banned', style: 'bg-red-600/10 text-red-400 border border-red-500/20' };
		}
		if (user.blockedUntil && new Date(user.blockedUntil) > new Date()) {
			return { label: 'Blocked', style: 'bg-orange-500/10 text-orange-400 border border-orange-500/20' };
		}
		if (user.suspendedUntil && new Date(user.suspendedUntil) > new Date()) {
			return { label: 'Suspended', style: 'bg-purple-500/10 text-purple-400 border border-purple-500/20' };
		}
		if (user.warningCount > 0) {
			return { label: `Warning (${user.warningCount})`, style: 'bg-amber-500/10 text-amber-400 border border-amber-500/20' };
		}
		return { label: 'Normal', style: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' };
	};

	const baseLimit = page * 10;
	// Is dropdown open on one of the last two visible rows?
	const isDropdownOpenOnLast = openDropdownUserId && 
		filteredUsers.slice(0, baseLimit).some((u, idx) => u.id === openDropdownUserId && idx >= baseLimit - 2);

	const visibleCount = isDropdownOpenOnLast ? baseLimit + 3 : baseLimit;

	const displayUsers = highlightedUserId
		? filteredUsers.filter(u => u.id.toString() === highlightedUserId.toString())
		: filteredUsers.slice(0, visibleCount);

	const hasMore = !highlightedUserId && (filteredUsers.length > visibleCount || contextHasMore);

	if (loading && displayUsers.length === 0) {
		return (
			<div className="space-y-4">
				{Array.from({ length: 5 }).map((_, i) => (
					<div
						key={i}
						className="h-16 w-full rounded-2xl border border-white/5 bg-white/5 animate-pulse"
					/>
				))}
			</div>
		);
	}

	if (displayUsers.length === 0) {
		return (
			<div className="flex flex-col items-center justify-center p-12 text-center rounded-3xl border border-white/10 bg-white/5 backdrop-blur-md">
				<div className="flex items-center justify-center size-14 rounded-2xl bg-white/5 border border-white/10 text-slate-400 mb-4">
					<Search className="size-6" />
				</div>
				<h3 className="text-base font-bold text-white mb-1">No matching users</h3>
				<p className="text-xs text-slate-400 max-w-xs leading-relaxed">
					Adjust your search parameters or filter options to locate users.
				</p>
			</div>
		);
	}

	return (
		<div className="space-y-4">
			{/* Desktop and Tablet: Grid Table Layout */}
			<div className="overflow-x-auto max-h-125 overflow-y-auto border border-white/5 rounded-2xl bg-[#0f172a]/30 relative no-scrollbar [scrollbar-width:none] [-ms-overflow-style:none]">
				<table className="w-full text-left border-collapse text-xs md:text-sm">
					<thead>
						<tr className="border-b border-white/10 bg-[#131b2e] text-slate-300 font-bold sticky top-0 z-10">
							<th className="px-6 py-4">Avatar & Name</th>
							<th className="px-6 py-4">Role</th>
							<th className="px-6 py-4">Department</th>
							<th className="px-6 py-4">Batch</th>
							<th className="px-6 py-4">Reports</th>
							<th className="px-6 py-4">Status</th>
							<th className="px-6 py-4 text-right">Actions</th>
						</tr>
					</thead>
					<tbody className="divide-y divide-white/5 text-slate-300">
						{displayUsers.map((user) => {
							const statusInfo = getUserStatusInfo(user);
							const isHighlighted = highlightedUserId && highlightedUserId.toString() === user.id.toString();

							return (
								<tr
									key={user.id}
									ref={el => rowRefs.current[user.id] = el}
									className={`transition-all duration-300 relative ${isHighlighted
											? 'animate-row-glow bg-purple-500/10 border-l-4 border-l-purple-500 shadow-[0_0_20px_rgba(168,85,247,0.15)] z-10'
											: 'hover:bg-white/5'
										}`}
								>
									{/* Avatar + Name */}
									<td className="px-6 py-4">
										<div className="flex items-center gap-3">
											{user.avatar ? (
												<img
													src={user.avatar}
													alt={user.name}
													className="size-9 rounded-full object-cover border border-white/10"
												/>
											) : (
												<div className="size-9 rounded-full bg-linear-to-tr from-purple-500/30 to-indigo-500/30 flex items-center justify-center font-bold text-white text-xs border border-white/10">
													{getInitials(user.name)}
												</div>
											)}
											<div>
												<p className="font-semibold text-white">{user.name}</p>
												<p className="text-[11px] text-slate-400">{user.email}</p>
											</div>
										</div>
									</td>

									{/* Role */}
									<td className="px-6 py-4">
										<span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg text-[10px] font-bold tracking-wider uppercase border ${user.role === 'student'
												? 'bg-blue-500/10 text-blue-400 border-blue-500/20'
												: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20'
											}`}>
											{user.role === 'student' ? <GraduationCap className="size-3.5" /> : <Award className="size-3.5" />}
											<span>{user.role}</span>
										</span>
									</td>

									{/* Department */}
									<td className="px-6 py-4 text-slate-300 font-medium">{user.department || 'N/A'}</td>

									{/* Batch */}
									<td className="px-6 py-4 font-mono text-xs">{user.batch || 'N/A'}</td>

									{/* Report Count */}
									<td className="px-6 py-4">
										<span className={`inline-flex items-center justify-center px-2.5 py-0.5 rounded-full text-[10px] font-bold ${getReportStyle(user.reportCount || 0)}`}>
											{user.reportCount || 0}
										</span>
									</td>

									{/* Moderation Status */}
									<td className="px-6 py-4">
										<span className={`inline-flex px-2 py-0.5 rounded-md text-[10px] font-bold ${statusInfo.style}`}>
											{statusInfo.label}
										</span>
									</td>

									{/* Actions */}
									<td className="px-6 py-4 text-right">
										<UserActionDropdown 
											user={user} 
											isOpen={openDropdownUserId === user.id}
											setIsOpen={(open) => setOpenDropdownUserId(open ? user.id : null)}
										/>
									</td>
								</tr>
							);
						})}
					</tbody>
				</table>
			</div>

			{/* Mobile: Stacked User Cards Layout */}
			<div className={`sm:hidden space-y-4 ${displayUsers.length === 1 ? 'pb-32' : ''}`}>
				{displayUsers.map((user) => {
					const statusInfo = getUserStatusInfo(user);
					const isHighlighted = highlightedUserId && highlightedUserId.toString() === user.id.toString();

					return (
						<div
							key={user.id}
							ref={el => rowRefs.current[user.id] = el}
							className={`p-4 rounded-2xl border transition-all duration-300 flex flex-col gap-3 relative ${isHighlighted
									? 'animate-row-glow border-purple-500 shadow-[0_0_20px_rgba(168,85,247,0.2)]'
									: 'bg-[#0f172a]/40 border-white/10 hover:border-white/25'
								}`}
						>
							<div className="flex items-start justify-between">
								<div className="flex items-center gap-3">
									{user.avatar ? (
										<img
											src={user.avatar}
											alt={user.name}
											className="size-10 rounded-full object-cover border border-white/10"
										/>
									) : (
										<div className="size-10 rounded-full bg-linear-to-tr from-purple-500/30 to-indigo-500/30 flex items-center justify-center font-bold text-white text-sm border border-white/10">
											{getInitials(user.name)}
										</div>
									)}
									<div>
										<p className="font-semibold text-white text-sm">{user.name}</p>
										<p className="text-xs text-slate-400">{user.email}</p>
									</div>
								</div>

								{/* Action Dropdown on right */}
								<UserActionDropdown 
									user={user} 
									isOpen={openDropdownUserId === user.id}
									setIsOpen={(open) => setOpenDropdownUserId(open ? user.id : null)}
								/>
							</div>

							<div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/5">
								{/* Role badge */}
								<span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-bold uppercase border ${user.role === 'student'
										? 'bg-blue-500/10 text-blue-400 border-blue-500/20'
										: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20'
									}`}>
									{user.role === 'student' ? <GraduationCap className="size-3" /> : <Award className="size-3" />}
									<span>{user.role}</span>
								</span>

								{/* Department */}
								<span className="text-[10px] text-slate-400 px-2 py-0.5 rounded-md bg-white/5 border border-white/5">
									{user.department || 'N/A'}
								</span>

								{/* Batch */}
								<span className="text-[10px] font-mono text-slate-400 px-2 py-0.5 rounded-md bg-white/5 border border-white/5">
									{user.batch || 'N/A'}
								</span>

								{/* Reports */}
								<span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${getReportStyle(user.reportCount || 0)}`}>
									{user.reportCount || 0} Reports
								</span>

								{/* Status */}
								<span className={`inline-flex px-2 py-0.5 rounded-md text-[10px] font-bold ${statusInfo.style}`}>
									{statusInfo.label}
								</span>
							</div>
						</div>
					);
				})}
			</div>

			{/* Show More Pagination Button */}
			{!highlightedUserId && hasMore && !loading && (
				<div className="flex justify-center mt-6">
					<button
						onClick={handleShowMore}
						className="px-6 py-2.5 rounded-2xl text-xs font-bold text-white bg-[#0f172a]/60 hover:bg-[#1e293b]/60 border border-white/10 hover:border-purple-500/40 shadow-[0_0_20px_rgba(168,85,247,0.05)] hover:shadow-[0_0_25px_rgba(168,85,247,0.15)] active:scale-95 transition-all cursor-pointer"
					>
						Show More Users
					</button>
				</div>
			)}
		</div>
	);
}