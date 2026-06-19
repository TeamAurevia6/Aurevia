import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Sidebar from '../components/layout/Sidebar';
import { useUser } from '../context/UserContext';
import { useAdminNotifications } from '../context/AdminNotificationContext';
import { ArrowLeft, User, MessageSquare, ThumbsUp, GraduationCap, Award, MapPin, Mail, Briefcase, Sparkles, Users } from 'lucide-react';

export default function AdminUserProfilePage() {
	const { id } = useParams();
	const navigate = useNavigate();
	const { users } = useUser();
	const { notifications } = useAdminNotifications();
	const [activeSubTab, setActiveSubTab] = useState('about'); // 'about', 'posts', 'network'

	const user = users.find((u) => u.id.toString() === id.toString());

	const relevantNotification = notifications.find(
		(n) => n.type === 'profileReport' && n.targetUser?.id?.toString() === id.toString()
	);
	const reporter = relevantNotification?.sender;
	const reason = relevantNotification?.reason;

	if (!user) {
		return (
			<div className="min-h-screen bg-[#02040a] text-slate-100 flex relative">
				<Sidebar activeTab="notifications" />
				<main className="flex-1 p-8 flex flex-col items-center justify-center">
					<div className="p-8 rounded-3xl border border-white/10 bg-white/5 backdrop-blur-md text-center max-w-sm">
						<h3 className="text-lg font-bold text-white mb-2">User Not Found</h3>
						<p className="text-xs text-slate-400 mb-6">
							The requested user profile does not exist or has been deleted.
						</p>
						<button
							onClick={() => navigate(-1)}
							className="px-4 py-2 bg-purple-600 text-xs font-bold text-white rounded-xl hover:bg-purple-700 cursor-pointer"
						>
							Go Back
						</button>
					</div>
				</main>
			</div>
		);
	}

	// Mock experiences if not present
	const experiences = user.experiences || [
		{
			role: user.role === 'student' ? 'Student Member' : 'Alumni Member',
			company: 'SKFGI College',
			duration: user.batch || '2022-2026',
			description: 'Actively participating in technical and networking events on the Aurevia platform.'
		}
	];

	// Mock skills if not present
	const skills = user.skills || ['React', 'Node.js', 'TailwindCSS', 'JavaScript', 'Problem Solving'];

	// Mock bio/about
	const aboutText = user.about || `Hello! I am ${user.name}, a ${user.role} in ${user.department || 'Computer Science & Engineering'} at SKFGI. Connect with me to network and discuss tech opportunities.`;

	// Mock user posts (Hide scheduled posts)
	const mockUserPosts = [
		{
			id: `p_u_${id}_1`,
			content: `Extremely excited to share my progress on the final year project on Aurevia. Looking forward to suggestions and mentorship from the senior alumni network! 🚀🎓`,
			likes: 12,
			comments: 3,
			createdAt: '2 days ago'
		},
		{
			id: `p_u_${id}_2`,
			content: `Networking is the key to unlocking new professional opportunities. Let's sync up and build something amazing together! 💻✨`,
			likes: 24,
			comments: 5,
			createdAt: '5 days ago'
		}
	];

	// Mock followers and following list
	const mockFollowers = [
		{ id: 'f1', name: 'Sarah Jenkins', role: 'Alumni', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop' },
		{ id: 'f2', name: 'John Student', role: 'Student', avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=100&h=100&fit=crop' }
	];

	const mockFollowing = [
		{ id: 'f3', name: 'Dr. Sarah Chen', role: 'Alumni', avatar: 'https://i.pravatar.cc/150?u=sarah' },
		{ id: 'f4', name: 'Elena Rodriguez', role: 'Alumni', avatar: 'https://i.pravatar.cc/150?u=102' }
	];

	return (
		<div className="min-h-screen bg-[#02040a] text-slate-100 flex flex-col lg:flex-row relative">
			{/* Background neon elements */}
			<div className="absolute top-0 right-0 w-120 h-120 bg-purple-500/5 blur-[150px] pointer-events-none" />
			<div className="absolute bottom-0 left-0 w-120 h-120 bg-indigo-500/5 blur-[150px] pointer-events-none" />

			<Sidebar activeTab="notifications" />

			<main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 md:pt-20 pt-20 lg:pt-8 flex flex-col gap-6 relative z-10">
				
				{/* Top Header back button */}
				<header className="flex items-center gap-4 pb-4 border-b border-white/10 select-none">
					<button
						onClick={() => navigate(-1)}
						className="p-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/20 text-slate-300 hover:text-white transition-all cursor-pointer"
					>
						<ArrowLeft className="size-4" />
					</button>
					<div>
						<h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
							User Profile Review
						</h2>
						<p className="text-[10px] text-slate-400 mt-0.5">
							Review reported profiles and examine networking data.
						</p>
					</div>
				</header>

				{/* Reporter & Reported Info Box */}
				{relevantNotification && (
					<div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-3xl border border-white/10 bg-slate-900/60 backdrop-blur-md select-none">
						<div>
							<h4 className="text-[10px] font-bold text-rose-400 uppercase tracking-wider mb-2">Reporter Details</h4>
							<div className="flex items-center gap-2.5">
								{reporter?.avatar ? (
									<img src={reporter.avatar} alt="" className="size-8 rounded-full object-cover border border-white/5" />
								) : (
									<div className="size-8 rounded-full bg-slate-800 flex items-center justify-center font-bold text-white text-xs border border-white/5">
										{reporter?.name?.[0] || 'R'}
									</div>
								)}
								<div>
									<p className="text-xs font-bold text-white">{reporter?.name}</p>
									<p className="text-[10px] text-slate-400 capitalize">{reporter?.role || 'User'}</p>
								</div>
							</div>
						</div>
						
						<div>
							<h4 className="text-[10px] font-bold text-amber-400 uppercase tracking-wider mb-2">Reported User Details</h4>
							<div className="flex items-center gap-2.5">
								{user.avatar ? (
									<img src={user.avatar} alt="" className="size-8 rounded-full object-cover border border-white/5" />
								) : (
									<div className="size-8 rounded-full bg-slate-800 flex items-center justify-center font-bold text-white text-xs border border-white/5">
										{user.name?.[0] || 'U'}
									</div>
								)}
								<div>
									<p className="text-xs font-bold text-white">{user.name}</p>
									<p className="text-[10px] text-slate-400 capitalize">{user.role || 'User'}</p>
								</div>
							</div>
						</div>
						
						<div className="md:col-span-2 pt-2 border-t border-white/5">
							<p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Reason for Report</p>
							<p className="text-xs text-rose-300 font-medium bg-rose-500/10 border border-rose-500/20 px-3 py-1.5 rounded-lg">
								{reason || 'No reason provided'}
							</p>
						</div>
					</div>
				)}

				{/* User Profile Header Card */}
				<div className="p-6 rounded-3xl border border-white/10 bg-white/5 backdrop-blur-md flex flex-col md:flex-row gap-6 items-center md:items-start select-none">
					{/* Avatar */}
					{user.avatar ? (
						<img
							src={user.avatar}
							alt={user.name}
							className="size-24 rounded-full object-cover border-2 border-purple-500/35 shadow-[0_0_20px_rgba(168,85,247,0.2)]"
						/>
					) : (
						<div className="size-24 rounded-full bg-linear-to-tr from-purple-500/30 to-indigo-500/30 flex items-center justify-center font-bold text-white text-3xl border-2 border-purple-500/35 shadow-[0_0_20px_rgba(168,85,247,0.2)]">
							{user.name.split(' ').map(n => n[0]).join('')}
						</div>
					)}

					{/* Profile Main info */}
					<div className="flex-1 text-center md:text-left space-y-2">
						<div className="flex flex-col md:flex-row md:items-center gap-2">
							<h3 className="text-xl font-bold text-white">{user.name}</h3>
							<span className={`self-center md:self-auto inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-[9px] font-bold uppercase tracking-wider border ${
								user.role === 'student'
									? 'bg-blue-500/10 text-blue-400 border-blue-500/20'
									: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20'
							}`}>
								{user.role === 'student' ? <GraduationCap className="size-3" /> : <Award className="size-3" />}
								<span>{user.role}</span>
							</span>
						</div>

						{/* Bio labels list */}
						<div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-xs text-slate-400">
							<span className="flex items-center gap-1.5">
								<Mail className="size-3.5 text-slate-500" />
								{user.email}
							</span>
							<span className="flex items-center gap-1.5">
								<Briefcase className="size-3.5 text-slate-500" />
								{user.department || 'Computer Science & Engineering'}
							</span>
							<span className="flex items-center gap-1.5 font-mono">
								<MapPin className="size-3.5 text-slate-500" />
								Batch {user.batch || 'N/A'}
							</span>
						</div>
					</div>
				</div>

				{/* Profile Content Navigation Tabs */}
				<div className="flex items-center gap-1 border-b border-white/5 pb-px mb-2 select-none">
					<button
						onClick={() => setActiveSubTab('about')}
						className={`px-4 py-2 text-xs border-b-2 cursor-pointer transition-all duration-300 ${
							activeSubTab === 'about'
								? 'border-purple-500 text-white font-bold'
								: 'border-transparent text-slate-500 hover:text-slate-300 font-semibold'
						}`}
					>
						About & Career Details
					</button>
					<button
						onClick={() => setActiveSubTab('posts')}
						className={`px-4 py-2 text-xs border-b-2 cursor-pointer transition-all duration-300 ${
							activeSubTab === 'posts'
								? 'border-purple-500 text-white font-bold'
								: 'border-transparent text-slate-500 hover:text-slate-300 font-semibold'
						}`}
					>
						Platform Posts ({mockUserPosts.length})
					</button>
					<button
						onClick={() => setActiveSubTab('network')}
						className={`px-4 py-2 text-xs border-b-2 cursor-pointer transition-all duration-300 ${
							activeSubTab === 'network'
								? 'border-purple-500 text-white font-bold'
								: 'border-transparent text-slate-500 hover:text-slate-300 font-semibold'
						}`}
					>
						Connections Network
					</button>
				</div>

				{/* Tab Panels */}
				<div className="space-y-6">
					
					{/* 1. About and Career */}
					{activeSubTab === 'about' && (
						<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
							
							{/* About text box */}
							<div className="md:col-span-2 p-5 rounded-2xl border border-white/10 bg-white/5 space-y-4">
								<h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
									<User className="size-4 text-purple-400" />
									<span>About Me</span>
								</h4>
								<p className="text-xs text-slate-300 leading-relaxed font-normal whitespace-pre-wrap">
									{aboutText}
								</p>
							</div>

							{/* Skills list sidebar */}
							<div className="p-5 rounded-2xl border border-white/10 bg-white/5 space-y-4">
								<h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
									<Sparkles className="size-4 text-purple-400" />
									<span>Skills</span>
								</h4>
								<div className="flex flex-wrap gap-2 pt-1">
									{skills.map((skill) => (
										<span
											key={skill}
											className="px-2.5 py-1 rounded-lg border border-white/5 bg-slate-900/60 text-[10px] font-semibold text-slate-300 hover:text-white hover:border-white/15 transition-all"
										>
											{skill}
										</span>
									))}
								</div>
							</div>

							{/* Experience list details */}
							<div className="md:col-span-3 p-5 rounded-2xl border border-white/10 bg-white/5 space-y-4">
								<h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
									<Briefcase className="size-4 text-purple-400" />
									<span>Experience & Work History</span>
								</h4>
								<div className="space-y-4 pt-1">
									{experiences.map((exp, index) => (
										<div key={index} className="flex gap-4 border-l border-white/10 pl-4 py-1 relative">
											{/* Dot on line */}
											<span className="absolute -left-1.5 top-2.5 size-3 rounded-full bg-purple-500 border-2 border-slate-900" />
											<div className="space-y-1">
												<h5 className="text-xs font-bold text-white">{exp.role}</h5>
												<p className="text-[10px] text-slate-400 font-semibold">{exp.company} | {exp.duration}</p>
												<p className="text-[11px] text-slate-400 leading-relaxed font-normal mt-1">{exp.description}</p>
											</div>
										</div>
									))}
								</div>
							</div>

						</div>
					)}

					{/* 2. Posts */}
					{activeSubTab === 'posts' && (
						<div className="space-y-4 max-w-2xl">
							{mockUserPosts.map((post) => (
								<div key={post.id} className="rounded-2xl border border-white/10 bg-slate-900/40 backdrop-blur-md overflow-hidden relative shadow-lg">
									{/* Post Header */}
									<div className="flex items-start justify-between px-5 pt-5 pb-3">
										<div className="flex items-center gap-3 min-w-0">
											{user.avatar ? (
												<img
													src={user.avatar}
													alt={user.name}
													className="w-11 h-11 rounded-full object-cover ring-2 ring-white/5"
												/>
											) : (
												<div className="w-11 h-11 rounded-full bg-linear-to-tr from-violet-400 to-indigo-600 flex items-center justify-center text-white font-semibold text-sm ring-2 ring-white/5 shrink-0">
													{user.name ? user.name.split(" ").map(w => w[0]).join("").slice(0, 2) : "U"}
												</div>
											)}

											<div className="min-w-0">
												<h3 className="text-sm font-semibold text-white truncate">
													{user.name}
												</h3>
												<p className="text-xs text-slate-400 truncate">
													{user.bio || user.designation || 'SKFGI Platform Member'}
												</p>
												<p className="text-[11px] text-slate-500 mt-0.5">{post.createdAt || 'Recent'}</p>
											</div>
										</div>
									</div>

									{/* Post Content */}
									<div className="px-5 pb-3">
										<p className="text-sm text-slate-200 leading-relaxed whitespace-pre-wrap font-normal">
											{post.content}
										</p>
										{post.image && (
											<img
												src={post.image}
												alt="Post"
												className="mt-3 rounded-xl w-full max-h-96 object-cover border border-white/5"
											/>
										)}
									</div>

									{/* Post Stats */}
									<div className="flex items-center justify-between px-5 py-2 text-xs text-slate-500 border-t border-white/5">
										<span>
											{post.likes || 0} {(post.likes === 1) ? "like" : "likes"}
										</span>
										<span>{post.comments || 0} comments</span>
									</div>

									{/* Action buttons structure */}
									<div className="flex items-center border-t border-white/5 text-slate-400 text-xs">
										<div className="flex-1 flex items-center justify-center gap-2 py-3 border-r border-white/5">
											<ThumbsUp className="size-4 text-slate-400" />
											<span>Like</span>
										</div>
										<div className="flex-1 flex items-center justify-center gap-2 py-3">
											<MessageSquare className="size-4 text-slate-400" />
											<span>Comment</span>
										</div>
									</div>
								</div>
							))}
						</div>
					)}

					{/* 3. Connections */}
					{activeSubTab === 'network' && (
						<div className="grid grid-cols-1 md:grid-cols-2 gap-6 select-none">
							
							{/* Followers Panel */}
							<div className="p-5 rounded-2xl border border-white/10 bg-white/5 space-y-4">
								<h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
									<Users className="size-4 text-purple-400" />
									<span>Followers</span>
								</h4>
								<div className="divide-y divide-white/5">
									{mockFollowers.map((f) => (
										<div key={f.id} className="flex items-center gap-3 py-3">
											<img src={f.avatar} alt={f.name} className="size-9 rounded-full object-cover border border-white/10" />
											<div>
												<p className="text-xs font-semibold text-white">{f.name}</p>
												<p className="text-[10px] text-slate-400">{f.role}</p>
											</div>
										</div>
									))}
								</div>
							</div>

							{/* Following Panel */}
							<div className="p-5 rounded-2xl border border-white/10 bg-white/5 space-y-4">
								<h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
									<Users className="size-4 text-purple-400" />
									<span>Following</span>
								</h4>
								<div className="divide-y divide-white/5">
									{mockFollowing.map((f) => (
										<div key={f.id} className="flex items-center gap-3 py-3">
											<img src={f.avatar} alt={f.name} className="size-9 rounded-full object-cover border border-white/10" />
											<div>
												<p className="text-xs font-semibold text-white">{f.name}</p>
												<p className="text-[10px] text-slate-400">{f.role}</p>
											</div>
										</div>
									))}
								</div>
							</div>

						</div>
					)}

				</div>

			</main>
		</div>
	);
}
