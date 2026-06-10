import React, { useState, useEffect } from 'react';
import { Search, Quote } from 'lucide-react';
import ChatCard from './ChatCard';
import ChatOptionsMenu from './ChatOptionsMenu';

export default function ChatList({
	users,
	selectedChat,
	onlineUsers,
	unreadCounts,
	lastMessages,
	onChatSelect,
	onSearchChange,
	onMarkAllRead,
	isMuted,
	onToggleMute,
}) {
	const [searchTerm, setSearchTerm] = useState('');

	// 300ms Search Debounce
	useEffect(() => {
		const handler = setTimeout(() => {
			onSearchChange(searchTerm);
		}, 300);

		return () => clearTimeout(handler);
	}, [searchTerm, onSearchChange]);

	return (
		<div className="flex flex-col h-full bg-white/40 backdrop-blur-xl border border-white/40 rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.04)] overflow-hidden">
			{/* List Header */}
			<div className="p-4 border-b border-white/30">
				<div className="flex items-center justify-between mb-3.5">
					<h2 className="text-xl font-bold bg-linear-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
						Conversations
					</h2>
					
					{/* Options Menu */}
					<ChatOptionsMenu
						onMarkAllRead={onMarkAllRead}
						isMuted={isMuted}
						onToggleMute={onToggleMute}
					/>
				</div>

				{/* Glass Hero Section - Top Quote */}
				<div className="mb-4 p-3 bg-linear-to-r from-cyan-500/10 to-blue-500/10 border border-white/50 rounded-xl relative overflow-hidden shadow-xs">
					<Quote className="absolute -right-2 -bottom-2 size-16 text-cyan-500/5 rotate-180 pointer-events-none" />
					<p className="text-xs font-semibold text-cyan-800 leading-tight">
						"Connect, share, and grow your network"
					</p>
				</div>

				{/* Search Bar */}
				<div className="relative">
					<Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-gray-400" />
					<input
						type="text"
						value={searchTerm}
						onChange={(e) => setSearchTerm(e.target.value)}
						placeholder="Search name, role or company..."
						className="w-full rounded-xl border border-white/50 bg-white/60 text-xs text-gray-800 placeholder:text-gray-400 py-3.5 pl-10 pr-4 backdrop-blur-md focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/10 transition-all"
					/>
				</div>
			</div>

			{/* Users List Container */}
			<div className="flex-1 overflow-y-auto p-3 custom-scrollbar">
				{users.length > 0 ? (
					users.map((user) => {
						const isOnline = onlineUsers.includes(user.id.toString());
						const unreadCount = unreadCounts[user.id] || 0;
						const lastMsg = lastMessages[user.id] || null;
						const isSelected = selectedChat?.id === user.id;

						return (
							<ChatCard
								key={user.id}
								user={user}
								isSelected={isSelected}
								isOnline={isOnline}
								unreadCount={unreadCount}
								lastMessage={lastMsg}
								onClick={() => onChatSelect(user)}
							/>
						);
					})
				) : (
					<div className="flex flex-col items-center justify-center h-48 text-center px-4">
						<p className="text-xs text-gray-400 font-semibold italic">No conversations found</p>
					</div>
				)}
			</div>
		</div>
	);
}
