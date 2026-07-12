/**
 * WelcomeCard — Top of center feed.
 * Shows user avatar, name, role badge, and designation.
 * Modern gradient accent with glass morphic styling.
 */
export default function WelcomeCard({ currentUser }) {
	if (!currentUser) return null;

	const initials = currentUser.name
		? currentUser.name
				.split(' ')
				.map((w) => w[0])
				.join('')
				.slice(0, 2)
		: 'U';

	return (
		<div className="relative overflow-hidden bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-4">
			{/* Gradient accent bar */}
			<div className="absolute top-0 left-0 right-0 h-1 bg-linear-to-r from-cyan-400 via-blue-500 to-indigo-500" />

			{/* Background decorative element */}
			<div className="absolute top-0 right-0 w-32 h-32 bg-linear-to-bl from-cyan-400 to-transparent rounded-bl-full opacity-60" />

			<div className="relative flex items-center gap-4">
				{/* Avatar */}
				{(currentUser.avatar || currentUser.profileImage) ? (
					<img
						src={currentUser.avatar || currentUser.profileImage}
						alt={currentUser.name}
						className="w-14 h-14 rounded-full object-cover ring-2 ring-cyan-600 shadow-md"
					/>
				) : (
					<div className="w-14 h-14 rounded-full bg-linear-to-br from-cyan-400 via-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-lg shadow-md ring-2 ring-cyan-100">
						{initials}
					</div>
				)}

				{/* Info */}
				<div className="min-w-0 flex-1">
					<p className="text-xs text-gray-400 font-medium tracking-wide uppercase">
						Welcome Back,
					</p>
					<h2 className="text-lg font-bold text-gray-900 truncate mt-0.5">
						{currentUser.name}
					</h2>
					<div className="flex items-center gap-2 mt-1 flex-wrap">
						<span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-linear-to-r from-cyan-500 to-blue-600 text-white shadow-sm">
							{currentUser.role}
						</span>
						{currentUser.designation && (
							<span className="text-xs text-gray-500 truncate">
								{currentUser.designation}
							</span>
						)}
					</div>
				</div>
			</div>
		</div>
	);
}
