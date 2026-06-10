import React from 'react';

export default function ChatCard({ user, isSelected, isOnline, unreadCount, lastMessage, onClick }) {
	const { name, avatar, designation, company } = user;

	// Format timestamp for last message matching:
	// "2m ago", "11:45 AM", "Yesterday", "Mon", or standard date
	const formatLastMsgTime = (isoString) => {
		if (!isoString) return '';
		try {
			const date = new Date(isoString);
			const now = new Date();
			const diffMs = now - date;
			const diffMins = Math.floor(diffMs / 60000);
			
			if (diffMins < 1) {
				return 'Just now';
			}
			if (diffMins < 60) {
				return `${diffMins}m ago`;
			}
			
			// Today
			if (date.toDateString() === now.toDateString()) {
				return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
			}
			
			// Yesterday
			const yesterday = new Date(now);
			yesterday.setDate(now.getDate() - 1);
			if (date.toDateString() === yesterday.toDateString()) {
				return 'Yesterday';
			}
			
			// Within 7 days: day of week (e.g. "Mon")
			if (diffMs < 7 * 24 * 3600 * 1000) {
				return date.toLocaleDateString([], { weekday: 'short' });
			}
			
			// Older
			return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
		} catch {
			return '';
		}
	};

	const getPreviewText = (msg) => {
		if (!msg) return '';
		if (msg.text) {
			return msg.text;
		}
		if (msg.attachment) {
			const type = msg.attachment.type || '';
			const name = msg.attachment.name || 'Attachment';
			if (type.startsWith('image/')) {
				return `📷 ${name}`;
			}
			return `📎 ${name}`;
		}
		return '';
	};

	return (
		<div
			onClick={onClick}
			className={`flex items-center gap-3.5 p-3.5 mb-2 rounded-2xl cursor-pointer border transition-all duration-300 select-none ${
				isSelected
					? 'bg-linear-to-r from-cyan-500/15 to-blue-500/15 border-cyan-500/30 shadow-[0_4px_16px_rgba(6,182,212,0.06)]'
					: 'bg-white/50 border-white/30 hover:bg-white/85 hover:border-white/50 hover:shadow-[0_8px_24px_rgba(6,182,212,0.1)]'
			}`}
		>
			{/* Avatar with Online indicator */}
			<div className="relative w-12 h-12 rounded-full border border-white/40 shadow-xs shrink-0 flex items-center justify-center text-white bg-linear-to-br from-cyan-400 to-blue-500 font-bold text-base">
				{avatar ? (
					<img
						src={avatar}
						alt={name}
						className="w-full h-full rounded-full object-cover"
					/>
				) : (
					<span>{name?.[0] || 'U'}</span>
				)}
				
				{/* Online dot */}
				<span className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${
					isOnline ? 'bg-emerald-500' : 'bg-gray-400'
				}`} />
			</div>

			{/* Content Info */}
			<div className="flex-1 min-w-0">
				<div className="flex items-baseline justify-between mb-0.5">
					<h4 className="text-sm font-bold text-gray-900 truncate">
						{name}
					</h4>
					<span className="text-[9px] font-medium text-gray-400">
						{lastMessage ? formatLastMsgTime(lastMessage.createdAt) : ''}
					</span>
				</div>

				<p className="text-[10px] text-gray-500 truncate font-semibold mb-1">
					{designation} {company ? `@ ${company}` : ''}
				</p>

				{/* Last Message preview */}
				{lastMessage ? (
					<p className={`text-xs truncate ${unreadCount > 0 ? 'text-gray-900 font-bold' : 'text-gray-400 font-medium'}`}>
						{getPreviewText(lastMessage)}
					</p>
				) : (
					<p className="text-xs text-gray-300 italic font-medium">No messages yet</p>
				)}
			</div>

			{/* Unread count badge */}
			{unreadCount > 0 && (
				<span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[10px] font-bold bg-linear-to-r from-cyan-500 to-blue-500 text-white shadow-[0_2px_8px_rgba(6,182,212,0.2)] shrink-0">
					{unreadCount}
				</span>
			)}
		</div>
	);
}
