import { useState, useRef, useEffect } from 'react';
import { UserPlus, X, Search } from 'lucide-react';

const MOCK_FOLLOWERS = [
	{
		id: 'f1',
		name: 'Dr. Sarah Mitchell',
		avatar:
			'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=60&h=60&fit=crop&crop=face',
		role: 'Alumni',
	},
	{
		id: 'f2',
		name: 'James Rivera',
		avatar:
			'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=60&h=60&fit=crop&crop=face',
		role: 'Student',
	},
	{
		id: 'f3',
		name: 'Priya Sharma',
		avatar:
			'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=60&h=60&fit=crop&crop=face',
		role: 'Alumni',
	},
	{
		id: 'f4',
		name: 'Emily Chen',
		avatar:
			'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=60&h=60&fit=crop&crop=face',
		role: 'Alumni',
	},
	{
		id: 'f5',
		name: 'Marcus Johnson',
		avatar:
			'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=60&h=60&fit=crop&crop=face',
		role: 'Student',
	},
	{
		id: 'f6',
		name: 'Lisa Tanaka',
		avatar:
			'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=60&h=60&fit=crop&crop=face',
		role: 'Alumni',
	},
	{
		id: 'f7',
		name: 'David Okafor',
		avatar:
			'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=60&h=60&fit=crop&crop=face',
		role: 'Student',
	},
	{
		id: 'f8',
		name: 'Aisha Patel',
		avatar:
			'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=60&h=60&fit=crop&crop=face',
		role: 'Alumni',
	},
];

export default function TagUsers({
	taggedUsers,
	onTaggedUsersChange,
}) {
	const [open, setOpen] = useState(false);
	const [search, setSearch] = useState('');

	const containerRef = useRef(null);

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

	const filtered = MOCK_FOLLOWERS.filter(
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
			className="
        overflow-hidden
        rounded-2xl
        border border-cyan-100
        bg-white
        shadow-lg shadow-cyan-100/40
      "
		>
			{/* Gradient Accent */}
			<div className="h-1 w-full bg-gradient-to-r from-[#5B2D91] via-[#4F7DF3] to-[#34D6E8]" />

			<div className="p-5">
				{/* Header */}
				<div className="mb-4 flex items-center gap-2">
					<UserPlus
						className="h-4 w-4 text-cyan-500"
						strokeWidth={1.8}
					/>

					<h3 className="text-lg font-semibold text-[#5B2D91]">
						Tag People
					</h3>
				</div>

				{/* Tagged Users */}
				{taggedUsers.length > 0 && (
					<div className="mb-4 flex flex-wrap gap-2">
						{taggedUsers.map((user) => (
							<span
								key={user.id}
								className="
                  inline-flex items-center gap-2
                  rounded-xl
                  border border-cyan-100
                  bg-cyan-50
                  px-3 py-1.5
                  text-lg font-medium
                  text-[#5B2D91]
                "
							>
								<img
									src={user.avatar}
									alt={user.name}
									className="h-5 w-5 rounded-full object-cover"
								/>

								{user.name}

								<button
									type="button"
									onClick={() =>
										removeTag(user.id)
									}
									className="
                    flex h-4 w-4 items-center justify-center
                    rounded-full
                    text-cyan-500
                    transition-all
                    hover:bg-cyan-200
                    hover:text-[#5B2D91]
                  "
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
						className="
              pointer-events-none
              absolute left-3 top-1/2
              h-4 w-4
              -translate-y-1/2
              text-cyan-500
            "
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
						className="
              h-11 w-full
              rounded-xl
              border border-cyan-100
              bg-cyan-50
              pl-10 pr-4
              text-lg text-slate-700
              placeholder:text-cyan-400
              outline-none
              transition-all duration-300
              focus:border-cyan-300
              focus:bg-cyan-100/40
              focus:ring-4
              focus:ring-cyan-100
            "
					/>
				</div>

				{/* Dropdown */}
				{open && (
					<div
						className="
              mt-3
              max-h-64
              overflow-y-auto
              rounded-xl
              border border-cyan-100
              bg-white
              shadow-xl shadow-cyan-100/50
            "
					>
						{filtered.length > 0 ? (
							filtered.map((user) => (
								<button
									key={user.id}
									type="button"
									onClick={() =>
										addTag(user)
									}
									className="
                    flex w-full items-center gap-3
                    px-4 py-3
                    transition-all
                    hover:bg-cyan-50
                  "
								>
									<img
										src={user.avatar}
										alt={user.name}
										className="
                      h-9 w-9
                      rounded-full
                      object-cover
                      ring-2 ring-cyan-100
                    "
									/>

									<div className="text-left">
										<p className="text-lg font-medium text-[#5B2D91]">
											{user.name}
										</p>

										<p className="text-[16px] text-cyan-500">
											{user.role}
										</p>
									</div>
								</button>
							))
						) : (
							<div className="px-4 py-4 text-center">
								<p className="text-lg text-cyan-500">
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