import { useState } from 'react';
import { Share2, Edit, Camera, Link as LinkIcon, Check } from 'lucide-react';
import ConnectionButton from './ConnectionButton';

export default function ProfileHeader({
	profile,
	isOwner,
	onEditClick,
	currentUser,
	addToast,
	onStatusChange,
	onFollowersClick,
	onFollowingClick
}) {
	const [copied, setCopied] = useState(false);

	const handleShare = () => {
		const isSuspended = currentUser && currentUser.suspendedUntil && new Date(currentUser.suspendedUntil) > new Date();
		if (isSuspended) {
			addToast?.('Your account is suspended. Action disabled.', 'error');
			return;
		}
		navigator.clipboard.writeText(window.location.href);
		setCopied(true);
		setTimeout(() => setCopied(false), 2000);
	};

	const initials = profile?.name
		? profile.name
				.split(' ')
				.map((n) => n[0])
				.join('')
				.slice(0, 2)
		: '?';

	return (
		<div className="bg-white rounded-2xl shadow-sm border border-cyan-200/40 overflow-hidden relative group transition-all duration-300 hover:shadow-md">
			{/* Cover Image */}
			<div className="h-[220px] bg-linear-to-r from-cyan-400 via-blue-500 to-indigo-600 relative overflow-hidden">
				{profile?.coverImage ? (
					<img
						src={profile.coverImage}
						alt="Cover"
						className="w-full h-full object-cover"
					/>
				) : (
					<div className="w-full h-full opacity-30 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]" />
				)}
				{isOwner && (
					<button
						onClick={onEditClick}
						className="absolute top-4 right-4 bg-white/80 backdrop-blur-md p-2 rounded-full hover:bg-white text-gray-700 shadow-md transition-all duration-200 hover:scale-105 cursor-pointer"
						title="Change Cover Image"
					>
						<Camera className="size-4" />
					</button>
				)}
			</div>

			{/* Profile Info Area */}
			<div className="px-6 pb-6 pt-16 relative">
				{/* Overlapping Avatar */}
				<div className="absolute -top-16 left-6">
					<div className="relative group/avatar">
						{profile?.avatar ? (
							<img
								src={profile.avatar}
								alt={profile.name}
								className="w-32 h-32 rounded-full object-cover border-4 border-white shadow-lg bg-white"
							/>
						) : (
							<div className="w-32 h-32 rounded-full bg-linear-to-br from-cyan-400 to-blue-600 flex items-center justify-center text-white font-bold text-4xl border-4 border-white shadow-lg">
								{initials}
							</div>
						)}
						{isOwner && (
							<button
								onClick={onEditClick}
								className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center text-white opacity-0 group-hover/avatar:opacity-100 transition-opacity duration-200 cursor-pointer"
							>
								<Camera className="size-6" />
							</button>
						)}
					</div>
				</div>

				{/* Title and stats layout */}
				<div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
					<div className="min-w-0">
						<h1 className="text-2xl font-bold text-gray-900 leading-snug">
							{profile?.name || 'Aurevia Member'}
						</h1>
						<p className="text-sm font-medium text-cyan-600/90 mt-1">
							{profile?.bio || 'Professional Networking Member'}
						</p>
						
						{/* Bio text */}
						<p className="text-sm text-gray-600 mt-3 max-w-xl leading-relaxed">
							{profile?.about?.substring(0, 150) || 'Welcome to my Aurevia profile page.'}
						</p>
					</div>

					{/* Actions */}
					<div className="flex items-center gap-2.5 shrink-0 self-auto md:self-start mt-2 md:mt-0">
						<button
							onClick={handleShare}
							className="flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-all duration-200 cursor-pointer shadow-xs active:scale-95"
						>
							{copied ? (
								<>
									<Check className="size-4 text-green-600" />
									<span className="text-green-600">Copied!</span>
								</>
							) : (
								<>
									<Share2 className="size-4" />
									<span>Share Profile</span>
								</>
							)}
						</button>

						{isOwner ? (
							<button
								onClick={onEditClick}
								className="flex items-center gap-2 px-4 py-2 rounded-xl bg-linear-to-r from-cyan-500 to-blue-600 text-white text-sm font-semibold hover:shadow-md hover:brightness-105 transition-all duration-200 cursor-pointer active:scale-95"
							>
								<Edit className="size-4" />
								<span>Edit Profile</span>
							</button>
						) : (
							<ConnectionButton
								userId={profile?.id}
								currentUser={currentUser}
								addToast={addToast}
								onStatusChange={onStatusChange}
							/>
						)}
					</div>
				</div>

				{/* Divider */}
				<div className="border-t border-gray-100 my-4" />

				{/* Follow stats */}
				<div className="flex flex-wrap gap-6">
					<button
						onClick={onFollowersClick}
						className="flex items-baseline gap-1.5 hover:text-cyan-600 transition-colors cursor-pointer group text-left"
					>
						<span className="text-lg font-bold text-gray-900 group-hover:text-cyan-600">{profile?.followers ?? 0}</span>
						<span className="text-xs text-gray-500 group-hover:text-cyan-600/80">Followers</span>
					</button>
					<button
						onClick={onFollowingClick}
						className="flex items-baseline gap-1.5 hover:text-cyan-600 transition-colors cursor-pointer group text-left"
					>
						<span className="text-lg font-bold text-gray-900 group-hover:text-cyan-600">{profile?.following ?? 0}</span>
						<span className="text-xs text-gray-500 group-hover:text-cyan-600/80">Following</span>
					</button>
					<div className="flex items-baseline gap-1.5">
						<span className="text-lg font-bold text-gray-900">{profile?.postsCount ?? 0}</span>
						<span className="text-xs text-gray-500">Posts</span>
					</div>
				</div>
			</div>
		</div>
	);
}
