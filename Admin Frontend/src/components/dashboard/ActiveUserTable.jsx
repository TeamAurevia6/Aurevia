import { useState, useEffect } from 'react';
import { Search, Filter, GraduationCap, Award, UserCheck, AlertTriangle } from 'lucide-react';
import api from '../../services/api';

const getInitials = (name) => {
	if (!name) return 'A';
	const parts = name.trim().split(/\s+/);
	if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
	return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

export default function ActiveUserTable() {
	const [activeUsers, setActiveUsers] = useState([]);
	const [page, setPage] = useState(1);
	const [hasMore, setHasMore] = useState(false);
	const [loading, setLoading] = useState(false);

	// Filter states
	const [searchQuery, setSearchQuery] = useState('');
	const [debouncedSearch, setDebouncedSearch] = useState('');
	const [roleFilter, setRoleFilter] = useState(''); // '' (All), 'student', 'alumni'
	const [batchFilter, setBatchFilter] = useState(''); // '' (All), or specific batch

	const batchOptions = [
		{ value: '', label: 'All Batches' },
		{ value: '2022-2026', label: '2022 - 2026' },
		{ value: '2021-2025', label: '2021 - 2025' },
		{ value: '2020-2024', label: '2020 - 2024' },
		{ value: '2023-2027', label: '2023 - 2027' },
		{ value: '2015-2019', label: '2015 - 2019' },
		{ value: '2018-2022', label: '2018 - 2022' },
		{ value: '2016-2020', label: '2016 - 2020' },
		{ value: '2014-2018', label: '2014 - 2018' },
		{ value: '2012-2016', label: '2012 - 2016' }
	];

	// Debounce search input
	useEffect(() => {
		const handler = setTimeout(() => {
			setDebouncedSearch(searchQuery);
		}, 350);
		return () => clearTimeout(handler);
	}, [searchQuery]);

	// Reset page and reload users when filters change
	useEffect(() => {
		setPage(1);
		fetchUsers(1, true);
	}, [debouncedSearch, roleFilter, batchFilter]);

	const fetchUsers = async (pageNum, reset = false) => {
		setLoading(true);
		try {
			const response = await api.get('/admin/active-users', {
				params: {
					search: debouncedSearch,
					role: roleFilter,
					batch: batchFilter,
					page: pageNum,
					limit: 10
				}
			});

			if (response.data && response.data.users) {
				if (reset) {
					setActiveUsers(response.data.users);
				} else {
					// Append user list for "Show More"
					setActiveUsers(prev => [...prev, ...response.data.users]);
				}
				setHasMore(response.data.hasMore);
			}
		} catch (error) {
			console.error('Error fetching active users:', error);
		} finally {
			setLoading(false);
		}
	};

	const handleShowMore = () => {
		if (loading || !hasMore) return;
		const nextPage = page + 1;
		setPage(nextPage);
		fetchUsers(nextPage, false);
	};

	// Helper to format date
	const formatDate = (dateStr) => {
		if (!dateStr) return 'Not logged in yet';
		const date = new Date(dateStr);
		return date.toLocaleDateString('en-US', {
			month: 'short',
			day: 'numeric',
			year: 'numeric'
		});
	};

	return (
		<div className="flex flex-col p-6 rounded-3xl border border-white/10 bg-white/5">

			{/* Table Header Controls */}
			<div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
				<div>
					<h3 className="text-lg font-bold text-white flex items-center gap-2">
						<UserCheck className="size-5 text-purple-400" />
						Active User Management
					</h3>
					<p className="text-xs text-slate-400 mt-1">Search, filter, and audit active platform students and alumni</p>
				</div>

				{/* Search & Filters */}
				<div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
					{/* Search Field */}
					<div className="relative flex-1 min-w-[200px] sm:flex-none">
						<Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
						<input
							type="text"
							value={searchQuery}
							onChange={(e) => setSearchQuery(e.target.value)}
							placeholder="Search by name..."
							className="w-full sm:w-60 rounded-xl border border-white/10 bg-[#0f172a]/50 text-white placeholder:text-slate-400 pl-9 pr-4 py-2 text-sm focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500/20 transition-all"
						/>
					</div>

					{/* Role Filter */}
					<div className="relative">
						<select
							value={roleFilter}
							onChange={(e) => setRoleFilter(e.target.value)}
							className="appearance-none rounded-xl border border-white/10 bg-[#0f172a]/50 text-white pl-4 pr-9 py-2 text-sm focus:border-purple-500 focus:outline-none transition-all cursor-pointer"
						>
							<option value="" className="bg-[#0f172a] text-slate-300">All Roles</option>
							<option value="student" className="bg-[#0f172a] text-slate-300">Students</option>
							<option value="alumni" className="bg-[#0f172a] text-slate-300">Alumni</option>
						</select>
						<Filter className="absolute right-3 top-1/2 -translate-y-1/2 size-3.5 text-slate-400 pointer-events-none" />
					</div>

					{/* Batch Filter */}
					<div className="relative">
						<select
							value={batchFilter}
							onChange={(e) => setBatchFilter(e.target.value)}
							className="appearance-none rounded-xl border border-white/10 bg-[#0f172a]/50 text-white pl-4 pr-9 py-2 text-sm focus:border-purple-500 focus:outline-none transition-all cursor-pointer"
						>
							{batchOptions.map(opt => (
								<option key={opt.value} value={opt.value} className="bg-[#0f172a] text-slate-300">
									{opt.label}
								</option>
							))}
						</select>
						<Filter className="absolute right-3 top-1/2 -translate-y-1/2 size-3.5 text-slate-400 pointer-events-none" />
					</div>
				</div>
			</div>

			{/* Responsive Table Container */}
			<div className="overflow-x-auto border border-white/5 rounded-2xl bg-[#0f172a]/30">
				<table className="w-full text-left border-collapse text-sm">
					<thead>
						<tr className="border-b border-white/10 bg-white/5 text-slate-300 font-bold">
							<th className="px-6 py-4">User Details</th>
							<th className="px-6 py-4">Role</th>
							<th className="px-6 py-4">Batch</th>
							<th className="px-6 py-4">Status</th>
							<th className="px-6 py-4">Terms Accepted</th>
							<th className="px-6 py-4">First Login</th>
						</tr>
					</thead>
					<tbody className="divide-y divide-white/5 text-slate-300">
						{activeUsers.length > 0 ? (
							activeUsers.map((user) => (
								<tr key={user.id} className="hover:bg-white/5 transition-colors duration-200">
									{/* User Details */}
									<td className="px-6 py-4">
										<div className="flex items-center gap-3">
											{user.avatar || user.profileImage ? (
												<img 
													src={user.avatar || user.profileImage} 
													alt={user.name} 
													className="size-9 rounded-full object-cover border border-white/10"
												/>
											) : (
												<div className="size-9 rounded-full bg-gradient-to-tr from-purple-500/30 to-indigo-500/30 flex items-center justify-center font-bold text-white text-xs border border-white/10">
													{getInitials(user.name)}
												</div>
											)}
											<div>
												<p className="font-semibold text-white">{user.name}</p>
												<p className="text-xs text-slate-400">{user.email}</p>
											</div>
										</div>
									</td>

									{/* Role */}
									<td className="px-6 py-4">
										<span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg text-xs font-semibold ${user.role === 'student'
											? 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
											: 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
											}`}>
											{user.role === 'student' ? <GraduationCap className="size-3.5" /> : <Award className="size-3.5" />}
											<span className="capitalize">{user.role}</span>
										</span>
									</td>

									{/* Batch */}
									<td className="px-6 py-4 font-mono text-xs">{user.batch || 'N/A'}</td>

									{/* Socket Presence Status */}
									<td className="px-6 py-4">
										<div className="flex items-center gap-2">
											<div className={`size-2.5 rounded-full ${user.status === 'online' ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)] animate-pulse' : 'bg-slate-500'}`} />
											<span className="text-xs font-medium capitalize text-slate-300">{user.status}</span>
										</div>
									</td>

									{/* Terms Accepted Status */}
									<td className="px-6 py-4">
										<span className={`inline-flex px-2 py-0.5 rounded-md text-xs font-semibold ${user.hasAcceptedTerms
											? 'bg-emerald-500/15 text-emerald-400'
											: 'bg-amber-500/15 text-amber-400'
											}`}>
											{user.hasAcceptedTerms ? 'Accepted' : 'Pending'}
										</span>
									</td>

									{/* First Login Timestamp */}
									<td className="px-6 py-4 text-xs text-slate-400">{formatDate(user.firstLoginAt)}</td>
								</tr>
							))
						) : (
							!loading && (
								<tr>
									<td colSpan="7" className="px-6 py-12 text-center text-slate-400">
										<div className="flex flex-col items-center gap-2">
											<AlertTriangle className="size-8 text-amber-500" />
											<p className="font-semibold text-white">No Users Found</p>
											<p className="text-xs">Adjust your search parameters and filters</p>
										</div>
									</td>
								</tr>
							)
						)}

						{/* Paginated Loading Skeletons */}
						{loading && (
							Array.from({ length: resetQuery() ? 10 : 3 }).map((_, idx) => (
								<tr key={`skel-${idx}`} className="animate-pulse">
									<td className="px-6 py-4">
										<div className="flex items-center gap-3">
											<div className="size-9 rounded-full bg-slate-800" />
											<div className="space-y-1.5">
												<div className="h-4 w-32 bg-slate-800 rounded-sm" />
												<div className="h-3 w-40 bg-slate-800 rounded-sm" />
											</div>
										</div>
									</td>
									<td className="px-6 py-4"><div className="h-5 w-20 bg-slate-800 rounded-lg" /></td>
									<td className="px-6 py-4"><div className="h-3.5 w-16 bg-slate-800 rounded-sm" /></td>
									<td className="px-6 py-4">
										<div className="flex items-center gap-2">
											<div className="size-2.5 rounded-full bg-slate-800" />
											<div className="h-3.5 w-12 bg-slate-800 rounded-sm" />
										</div>
									</td>
									<td className="px-6 py-4"><div className="h-5 w-16 bg-slate-800 rounded-md" /></td>
									<td className="px-6 py-4"><div className="h-3.5 w-24 bg-slate-800 rounded-sm" /></td>
									<td className="px-6 py-4 text-center"><div className="size-5 bg-slate-800 rounded-lg mx-auto" /></td>
								</tr>
							))
						)}
					</tbody>
				</table>
			</div>

			{/* Show More Pagination Button */}
			{hasMore && !loading && (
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

	// Helper to determine if we are performing a fresh clean search
	function resetQuery() {
		return page === 1;
	}
}
