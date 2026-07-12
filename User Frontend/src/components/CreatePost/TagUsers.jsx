import { useState, useRef, useEffect } from 'react';
import { UserPlus, X, Search } from 'lucide-react';
import api from '../../services/api';

export default function TagUsers({
	taggedUsers,
	onTaggedUsersChange,
}) {
	const [open, setOpen] = useState(false);
	const [search, setSearch] = useState('');
	const [followers, setFollowers] = useState([]);
	const [loading, setLoading] = useState(false);

	const containerRef = useRef(null);

	useEffect(() => {
		const fetchFollowers = async () => {
			try {
				setLoading(true);
				const res = await api.get('/api/connections/synced');
				setFollowers(res.data || []);
			} catch (e) {
				console.error("Failed to fetch synced followers for tagging:", e);
			} finally {
				setLoading(false);
			}
		};
		fetchFollowers();
	}, []);

	useEffect(() => {
		function handleClickOutside(e) {
			if (
				containerRef.current &&
				!containerRef.current.contains(e.target)
			) {
				setOpen(false);
			}
		}

		if (open) {
			document.addEventListener(
				'mousedown',
				handleClickOutside
			);
		}

		return () =>
			document.removeEventListener(
				'mousedown',
				handleClickOutside
			);
	}, [open]);

	const filtered = followers.filter(
		(f) =>
			!taggedUsers.some((t) => t.id === f.id) &&
			f.name
				.toLowerCase()
				.includes(search.toLowerCase())
	);

	const addTag = (user) => {
		onTaggedUsersChange([
			...taggedUsers,
			user,
		]);
		setSearch('');
	};

	const removeTag = (id) => {
		onTaggedUsersChange(
			taggedUsers.filter((u) => u.id !== id)
		);
	};

	return (
		<div
			ref={containerRef}
			className="overflow-hidden rounded-2xl border border-cyan-100 bg-white shadow-lg shadow-cyan-100/40"
		>
			{/* Gradient Accent */}
			<div className="h-1 w-full bg-linear-to-r from-[#5B2D91] via-[#4F7DF3] to-[#34D6E8]" />

			<div className="p-5">
				{/* Header */}
				<div className="mb-4 flex items-center gap-2">
					<UserPlus
						className="h-4 w-4 text-cyan-500"
						strokeWidth={1.8}
					/>

					<h3 className="text-lg font-semibold">
						Tag People
					</h3>
				</div>

				{/* Tagged Users */}
				{taggedUsers.length > 0 && (
					<div className="mb-4 flex flex-wrap gap-2">
						{taggedUsers.map((user) => (
							<span
								key={user.id}
								className="inline-flex items-center gap-2 rounded-xl border border-cyan-100 bg-cyan-50 px-3 py-1.5 text-lg font-medium"
							>
								{user.avatar ? (
									<img
										src={user.avatar}
										alt={user.name}
										className="h-5 w-5 rounded-full object-cover shrink-0"
									/>
								) : (
									<div className="h-5 w-5 rounded-full bg-linear-to-br from-violet-400 to-indigo-600 flex items-center justify-center text-white font-semibold text-[8px] shrink-0">
										{user.name
											? user.name
													.split(' ')
													.map((w) => w[0])
													.join('')
													.slice(0, 2)
													.toUpperCase()
											: '?'}
									</div>
								)}

								{user.name}

								<button
									type="button"
									onClick={() =>
										removeTag(user.id)
									}
									className="flex h-4 w-4 items-center justify-center rounded-full text-gray-600 transition-all hover:bg-cyan-200 hover:text-[#5B2D91]"
								>
									<X
										className="h-3 w-3"
										strokeWidth={2.5}
									/>
								</button>
							</span>
						))}
					</div>
				)}

				{/* Search Input */}
				<div className="relative">
					<Search
						className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-cyan-500"
						strokeWidth={1.8}
					/>

					<input
						type="text"
						value={search}
						onChange={(e) =>
							setSearch(e.target.value)
						}
						onFocus={() => setOpen(true)}
						placeholder="Search followers to tag..."
						className="h-11 w-full rounded-xl border border-gray-300 bg-gray-50 pl-10 pr-4 text-lg text-slate-700 outline-none transition-all duration-300 focus:border-cyan-300 focus:bg-cyan-100/40 focus:ring-4 focus:ring-cyan-100"
					/>
				</div>

				{/* Dropdown */}
				{open && (
					<div
						className="mt-3 max-h-64 overflow-y-auto rounded-xl border border-cyan-100 bg-white shadow-xl shadow-cyan-100/50"
					>
						{filtered.length > 0 ? (
							filtered.map((user) => (
								<button
									key={user.id}
									type="button"
									onClick={() =>
										addTag(user)
									}
									className="flex w-full items-center gap-3 px-4 py-3 transition-all hover:bg-cyan-50"
								>
									{user.avatar ? (
										<img
											src={user.avatar}
											alt={user.name}
											className="h-9 w-9 rounded-full object-cover ring-2 ring-cyan-600 shrink-0"
										/>
									) : (
										<div className="h-9 w-9 rounded-full bg-linear-to-br from-violet-400 to-indigo-600 flex items-center justify-center text-white font-semibold text-xs ring-2 ring-cyan-600 shrink-0 animate-pulse">
											{user.name
												? user.name
														.split(' ')
														.map((w) => w[0])
														.join('')
														.slice(0, 2)
														.toUpperCase()
												: '?'}
										</div>
									)}

									<div className="text-left">
										<p className="text-lg font-medium">
											{user.name}
										</p>

										<p className="text-[16px] text-gray-600">
											{user.role}
										</p>
									</div>
								</button>
							))
						) : (
							<div className="px-4 py-4 text-center">
								<p className="text-lg text-gray-600">
									No followers found.
								</p>
							</div>
						)}
					</div>
				)}
			</div>
		</div>
	);
}