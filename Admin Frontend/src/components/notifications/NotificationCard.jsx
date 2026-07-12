import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MoreVertical, Calendar, User, FileText, MessageSquare } from 'lucide-react';
import { useAdminNotifications, formatNotificationTime } from '../../context/AdminNotificationContext';
import NotificationDropdown from './NotificationDropdown';

const getInitials = (name) => {
	if (!name) return 'A';
	const parts = name.trim().split(/\s+/);
	if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
	return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

export default function NotificationCard({ notification }) {
	const navigate = useNavigate();
	const { markRead, setSelectedPost, setSelectedComment } = useAdminNotifications();
	const [dropdownOpen, setDropdownOpen] = useState(false);

	const {
		id,
		type,
		sender,
		targetUser,
		targetPost,
		targetComment,
		reason,
		preview,
		isRead,
		createdAt,
		eventData,
		actionTaken
	} = notification;

	const handleCardClick = () => {
		if (!isRead) {
			markRead(id);
		}
		if (type === 'eventApproval' || type === 'eventApprovalRequest') {
			navigate('/admin/event-approval');
		}
	};

	const handleViewDetails = () => {
		if (!isRead) {
			markRead(id);
		}
		if (type === 'profileReport' && targetUser) {
			navigate(`/admin/user/${targetUser.id}`);
		} else if (type === 'postReport' && targetPost) {
			// Attach reporting context to targetPost
			setSelectedPost({
				...targetPost,
				user: targetUser,
				reporter: sender,
				reason: reason,
				notificationId: id // to allow marking action taken inside modal
			});
		} else if (type === 'commentReport' && targetComment) {
			setSelectedComment({
				...targetComment,
				user: targetUser,
				targetPost: targetPost,
				reporter: sender,
				reason: reason,
				notificationId: id // to allow marking action taken inside modal
			});
		}
	};

	const handleTakeAction = () => {
		if (!isRead) {
			markRead(id);
		}
		if (targetUser) {
			navigate(`/admin/user-management?userId=${targetUser.id}&notificationId=${id}`);
		}
	};

	// Icon and styling mapping based on notification type
	const getTypeConfig = () => {
		switch (type) {
			case 'eventApproval':
			case 'eventApprovalRequest':
				return {
					label: 'Event Approval',
					color: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
					icon: Calendar
				};
			case 'profileReport':
				return {
					label: 'Profile Report',
					color: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
					icon: User
				};
			case 'postReport':
				return {
					label: 'Post Report',
					color: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
					icon: FileText
				};
			case 'commentReport':
				return {
					label: 'Comment Report',
					color: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
					icon: MessageSquare
				};
			default:
				return {
					label: 'Moderation Alert',
					color: 'bg-slate-500/10 text-slate-400 border-slate-500/20',
					icon: FileText
				};
		}
	};

	const config = getTypeConfig();
	const TypeIcon = config.icon;

	return (
		<div
			onClick={handleCardClick}
			className={`group relative flex gap-4 p-5 rounded-2xl border transition-all duration-300 select-none cursor-pointer ${
				isRead
					? 'bg-slate-900/30 border-white/5 hover:bg-slate-800/40 hover:border-white/15 hover:shadow-[0_0_20px_rgba(168,85,247,0.04)]'
					: 'bg-slate-800/40 border-white/15 shadow-[0_0_20px_rgba(168,85,247,0.06)] hover:bg-slate-800/60 hover:border-white/25 hover:shadow-[0_0_25px_rgba(168,85,247,0.1)]'
			} hover:scale-[1.005]`}
		>
			{/* Sender Avatar */}
			<div className="relative shrink-0 select-none">
				{sender && sender.avatar ? (
					<img
						src={sender.avatar}
						alt={sender.name}
						className="size-11 rounded-full object-cover border border-white/10"
					/>
				) : (
					<div className="size-11 rounded-full bg-linear-to-tr from-purple-500/30 to-indigo-500/30 flex items-center justify-center font-bold text-white text-sm border border-white/10">
						{getInitials(sender?.name)}
					</div>
				)}
				<div className={`absolute -bottom-1 -right-1 p-1 rounded-full bg-slate-900 border border-white/10 text-slate-300 ${config.color.split(' ')[1]}`}>
					<TypeIcon className="size-3" />
				</div>
			</div>

			{/* Main details feed */}
			<div className="flex-1 min-w-0 space-y-2.5">
				{/* Top meta tags info */}
				<div className="flex flex-wrap items-center gap-2">
					<span className="text-xs font-bold text-white tracking-wide">
						{sender ? sender.name : 'System'}
					</span>
					<span className={`px-2 py-0.5 rounded-lg text-[9px] font-bold uppercase tracking-wider border ${config.color}`}>
						{config.label}
					</span>
					<span className="text-[10px] text-slate-500 ml-auto font-medium">
						{formatNotificationTime(createdAt)}
					</span>
				</div>

				{/* Event specific visual display */}
				{(type === 'eventApproval' || type === 'eventApprovalRequest') && eventData ? (
					<div className="mt-2 rounded-xl border border-white/10 bg-slate-950/40 overflow-hidden flex flex-col md:flex-row gap-4">
						{eventData.bannerImage && (
							<img
								src={eventData.bannerImage}
								alt={eventData.title}
								className="w-full md:w-40 h-24 object-cover border-b md:border-b-0 md:border-r border-white/10 shrink-0"
							/>
						)}
						<div className="p-3.5 flex flex-col justify-between min-w-0">
							<div>
								<h4 className="text-xs font-bold text-white truncate">{eventData.title}</h4>
								<p className="text-[10px] text-slate-400 mt-1 truncate">
									Submitted by <span className="font-semibold text-purple-400">{eventData.creatorName}</span>
								</p>
							</div>
							<p className="text-[10px] text-slate-500 flex items-center gap-1 mt-2.5">
								<Calendar className="size-3.5 text-slate-400" />
								<span>{eventData.date} | {eventData.time}</span>
							</p>
						</div>
					</div>
				) : (
					/* Moderation report notification display */
					<div className="space-y-1.5">
						<p className="text-xs font-medium text-slate-300 leading-relaxed">
							{preview}
						</p>
						{reason && (
							<p className="text-[10px] font-semibold text-rose-400/90 flex items-center gap-1">
								<span>Reason:</span>
								<span className="text-slate-400 font-medium">{reason}</span>
							</p>
						)}
					</div>
				)}
			</div>

			{/* Right actions: Unread dot and Dropdown */}
			<div className="flex flex-col items-end justify-between shrink-0 select-none" onClick={(e) => e.stopPropagation()}>
				{/* Top right Dropdown Menu for reports */}
				{type !== 'eventApproval' && type !== 'eventApprovalRequest' ? (
					<div className="flex items-center gap-2">
						{actionTaken && (
							<span className="px-2 py-0.5 rounded-lg text-[9px] font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
								Action Taken
							</span>
						)}
						<div className="relative">
							<button
								onClick={() => setDropdownOpen(!dropdownOpen)}
								className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-all cursor-pointer"
							>
								<MoreVertical className="size-4" />
							</button>
							<NotificationDropdown
								isOpen={dropdownOpen}
								onClose={() => setDropdownOpen(false)}
								onViewDetails={handleViewDetails}
								onTakeAction={handleTakeAction}
								isViewDisabled={false}
								isActionDisabled={type === 'profileReport' && (!targetUser || targetUser.isDeleted)}
								hideTakeAction={actionTaken}
							/>
						</div>
					</div>
				) : (
					<div className="flex items-center gap-2">
						{actionTaken && (
							<span className="px-2 py-0.5 rounded-lg text-[9px] font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
								Action Taken
							</span>
						)}
						<div className="h-6 w-6" />
					</div>
				)}

				{/* Unread indicator */}
				{!isRead && (
					<span className="size-2.5 rounded-full bg-purple-500 shadow-[0_0_10px_rgba(168,85,247,0.7)] animate-pulse mb-1 mr-1.5" />
				)}
			</div>
		</div>
	);
}
