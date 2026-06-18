import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import Sidebar from '../components/Dashboard/Sidebar/Sidebar';
import MobileSidebar from '../components/Dashboard/Sidebar/MobileSidebar';
import ChatList from '../components/chat/ChatList';
import ChatWindow from '../components/chat/ChatWindow';
import { getAllUsers } from '../utils/selectors';
import { initSocket, getSocket } from '../socket/socket';
import { getCurrentUser, isAuthenticated } from '../services/authService';
import api from '../services/api';
import { toast } from 'sonner';

export default function ChatPage() {
	const [searchParams, setSearchParams] = useSearchParams();
	const navigate = useNavigate();

	// Authentication State
	const [currentUser] = useState(() => getCurrentUser());

	// Chat Main State
	const [chatUsers, setChatUsers] = useState([]);
	const [selectedChat, setSelectedChat] = useState(null);
	const selectedChatRef = useRef(null);
	const toastShownRef = useRef(false);

	useEffect(() => {
		selectedChatRef.current = selectedChat;
	}, [selectedChat]);
	const [messages, setMessages] = useState([]);
	const [searchQuery, setSearchQuery] = useState('');
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState(null);

	// Real-time states
	const [onlineUsers, setOnlineUsers] = useState([]);
	const [typingUsers, setTypingUsers] = useState({});
	const [socket, setSocket] = useState(null);

	// Notifications and previews states
	const [unreadCounts, setUnreadCounts] = useState({});
	const [lastMessages, setLastMessages] = useState({});
	const [isMuted, setIsMuted] = useState(false);

	// Initialize users and redirect if unauthenticated
	useEffect(() => {
		if (!isAuthenticated() || !currentUser) {
			navigate('/login');
			return;
		}
		if (currentUser.suspendedUntil && new Date(currentUser.suspendedUntil) > new Date()) {
			if (!toastShownRef.current) {
				toast.error('Your account is suspended. Action disabled.');
				toastShownRef.current = true;
			}
		}

		const updateChatUsers = () => {
			const blockedIds = JSON.parse(localStorage.getItem('aurevia_blocked_user_ids') || '[]');
			const filteredMockUsers = getAllUsers().filter(
				(u) => u.id.toString() !== currentUser.id.toString() &&
				       !blockedIds.includes(u.id.toString()) &&
				       localStorage.getItem(`aurevia_conn_${currentUser.id}_${u.id}`) !== 'blocked'
			);
			setChatUsers(filteredMockUsers);
		};

		updateChatUsers();
		
		window.addEventListener('aurevia_blocked_users_change', updateChatUsers);
		window.addEventListener('aurevia_connection_change', updateChatUsers);

		return () => {
			window.removeEventListener('aurevia_blocked_users_change', updateChatUsers);
			window.removeEventListener('aurevia_connection_change', updateChatUsers);
		};
	}, [currentUser, navigate]);

	// Load initial conversation states (unread counts and last messages) from backend
	useEffect(() => {
		if (!currentUser) return;

		const loadConversations = async () => {
			try {
				const conversations = await api.chats.getConversations();
				const counts = {};
				const lasts = {};

				Object.entries(conversations).forEach(([partnerId, data]) => {
					counts[partnerId] = data.unreadCount || 0;
					lasts[partnerId] = data.latestMessage || null;
				});

				setUnreadCounts(counts);
				setLastMessages(lasts);
			} catch (err) {
				console.error('Failed to load conversations:', err);
			}
		};

		loadConversations();
	}, [currentUser]);

	// Connect to Socket.io after auth
	useEffect(() => {
		if (!currentUser) return;

		const socketClient = initSocket(currentUser.id);
		setSocket(socketClient);

		const handleOnlineUsers = (users) => {
			setOnlineUsers(users.map(String));
		};

		const handlePresenceUpdated = ({ userId, status }) => {
			setOnlineUsers((prev) => {
				const idStr = userId.toString();
				if (status === 'online') {
					return prev.includes(idStr) ? prev : [...prev, idStr];
				} else {
					return prev.filter((id) => id !== idStr);
				}
			});
		};

		const handleUserStatus = ({ userId, status }) => {
			setOnlineUsers((prev) => {
				const idStr = userId.toString();
				if (status === 'online') {
					return prev.includes(idStr) ? prev : [...prev, idStr];
				} else {
					return prev.filter((id) => id !== idStr);
				}
			});
		};

		const handleUser = ({ userId, status }) => {
			setOnlineUsers((prev) => {
				const idStr = userId.toString();
				if (status === 'online' || status === true) {
					return prev.includes(idStr) ? prev : [...prev, idStr];
				} else {
					return prev.filter((id) => id !== idStr);
				}
			});
		};

		const handleIncomingMessage = (msg) => {
			const currentSelected = selectedChatRef.current;
			const isSenderSelected = currentSelected && msg.senderId.toString() === currentSelected.id.toString();
			const isReceiverSelected = currentSelected && msg.receiverId.toString() === currentSelected.id.toString();

			if (currentSelected && (isSenderSelected || isReceiverSelected)) {
				// Append message
				setMessages((prev) => {
					if (
						prev.some(
							(m) =>
								m._id === msg._id ||
								(m.tempId && m.tempId === msg.tempId),
						)
					) {
						return prev;
					}
					return [...prev, msg];
				});

				// If it's an incoming message, mark seen on backend and emit read-receipt
				if (msg.senderId.toString() === currentSelected.id.toString()) {
					api.chats
						.markSeen(currentSelected.id)
						.then(() => {
							socketClient.emit('read-receipt', {
								senderId: currentSelected.id.toString(),
								receiverId: currentUser.id.toString(),
							});
						})
						.catch(console.error);
				}
			} else {
				// Increment unread count for the sender
				setUnreadCounts((prev) => ({
					...prev,
					[msg.senderId]: (prev[msg.senderId] || 0) + 1,
				}));
			}

			// Update last messages preview
			const partnerId =
				msg.senderId.toString() === currentUser.id.toString()
					? msg.receiverId
					: msg.senderId;
			setLastMessages((prev) => ({
				...prev,
				[partnerId]: msg,
			}));
		};

		const handleReadReceipt = ({ senderId, receiverId }) => {
			// If we sent the messages and they were read by receiver
			if (senderId.toString() === currentUser.id.toString()) {
				const currentSelected = selectedChatRef.current;
				if (
					currentSelected &&
					currentSelected.id.toString() === receiverId.toString()
				) {
					setMessages((prev) =>
						prev.map((m) =>
							m.senderId.toString() === currentUser.id.toString()
								? { ...m, isSeen: true }
								: m,
						),
					);
				}
			}

			// If we read the messages (on another tab)
			if (receiverId.toString() === currentUser.id.toString()) {
				setUnreadCounts((prev) => ({
					...prev,
					[senderId]: 0,
				}));
			}
		};

		const handleTyping = ({ senderId, isTyping }) => {
			setTypingUsers((prev) => ({
				...prev,
				[senderId]: isTyping,
			}));
		};

		// Register event listeners
		socketClient.on('online-users', handleOnlineUsers);
		socketClient.on('presence_updated', handlePresenceUpdated);
		socketClient.on('user-status', handleUserStatus);
		socketClient.on('user', handleUser);
		socketClient.on('message', handleIncomingMessage);
		socketClient.on('read-receipt', handleReadReceipt);
		socketClient.on('typing', handleTyping);

		// Request the initial list of online users immediately upon mounting/connecting
		socketClient.emit('get_online_users', (users) => {
			if (users) {
				setOnlineUsers(users.map(String));
			}
		});

		return () => {
			// Clean up event listeners by reference on unmount (keeping the socket connection active for the sidebar)
			socketClient.off('online-users', handleOnlineUsers);
			socketClient.off('presence_updated', handlePresenceUpdated);
			socketClient.off('user-status', handleUserStatus);
			socketClient.off('user', handleUser);
			socketClient.off('message', handleIncomingMessage);
			socketClient.off('read-receipt', handleReadReceipt);
			socketClient.off('typing', handleTyping);
		};
	}, [currentUser]);

	// Handle URL Parameter (e.g. ?userId=xyz)
	useEffect(() => {
		if (chatUsers.length === 0) return;
		const userIdParam = searchParams.get('userId');
		if (userIdParam) {
			const matchedUser = chatUsers.find(
				(u) => u.id.toString() === userIdParam.toString(),
			);
			if (matchedUser) {
				setSelectedChat(matchedUser);
				fetchMessages(matchedUser.id);

				// Clear search query param so it doesn't trigger repeatedly on re-render
				setSearchParams({});
			}
		}
	}, [searchParams, chatUsers]);

	// Fetch Message History
	const fetchMessages = async (userId) => {
		setLoading(true);
		setError(null);
		try {
			const data = await api.chats.getMessages(userId);
			setMessages(data || []);

			// Update isSeen = true on backend
			await api.chats.markSeen(userId);

			// Emit read receipt event via socket
			if (socket) {
				socket.emit('read-receipt', {
					senderId: userId.toString(),
					receiverId: currentUser.id.toString(),
				});
			}

			// Reset unread count locally
			setUnreadCounts((prev) => ({
				...prev,
				[userId]: 0,
			}));
		} catch (err) {
			console.error('Failed to load messages:', err);
			setError(
				'Unable to retrieve message history. Please check your connection.',
			);
		} finally {
			setLoading(false);
		}
	};

	// Select a Chat Card
	const handleChatSelect = (user) => {
		setSelectedChat(user);
		fetchMessages(user.id);
	};

	// Send a Message
	const handleSendMessage = async (text, attachment) => {
		const currentUser = getCurrentUser();
		if (currentUser && currentUser.suspendedUntil && new Date(currentUser.suspendedUntil) > new Date()) {
			toast.error('Your account is suspended. Action disabled.');
			return;
		}
		if (!selectedChat || !currentUser) return;

		const tempId = `temp-${Date.now()}`;
		const messagePayload = {
			_id: tempId, // Temporary ID for optimistic updates
			tempId,
			senderId: currentUser.id,
			receiverId: selectedChat.id,
			text,
			attachment: attachment
				? {
						name: attachment.name,
						type: attachment.type,
						data: attachment.data,
					}
				: null,
			createdAt: new Date().toISOString(),
			isSeen: false,
		};

		// 1. Optimistic Update (Render bubble immediately)
		setMessages((prev) => [...prev, messagePayload]);

		// Update last message preview
		setLastMessages((prev) => ({
			...prev,
			[selectedChat.id]: messagePayload,
		}));

		// 2. Post to backend persistence API (which relays to receiver and other sender sessions)
		try {
			const savedMsg = await api.chats.sendMessage({
				senderId: currentUser.id,
				receiverId: selectedChat.id,
				text,
				attachment,
				socketId: socket?.id, // Send socket ID to prevent duplicate emission to this tab
			});

			// Replace optimistic message with persistent message
			setMessages((prev) =>
				prev.map((m) => (m.tempId === tempId ? savedMsg : m)),
			);

			// Update last message preview with real backend message
			setLastMessages((prev) => ({
				...prev,
				[selectedChat.id]: savedMsg,
			}));
		} catch (err) {
			console.error('Failed to persist message:', err);
			setError(
				'Failed to sync message with backend. Click retry to reload.',
			);
		}
	};

	// Mark all as read click
	const handleMarkAllRead = async () => {
		try {
			await api.chats.readAll();
			setUnreadCounts({});
		} catch (err) {
			console.error('Failed to mark all as read:', err);
		}
	};

	// Toggle Mute settings
	const handleToggleMute = async () => {
		try {
			await api.chats.mute();
			setIsMuted(!isMuted);
		} catch (err) {
			console.error('Failed to mute notifications:', err);
		}
	};

	// Handle Debounced Search filter
	const filteredUsers = chatUsers.filter((user) => {
		const query = searchQuery.toLowerCase();
		const nameMatch = user.name.toLowerCase().includes(query);
		const roleMatch = user.role
			? user.role.toLowerCase().includes(query)
			: false;
		const desMatch = user.designation
			? user.designation.toLowerCase().includes(query)
			: false;
		const compMatch = user.company
			? user.company.toLowerCase().includes(query)
			: false;
		return nameMatch || roleMatch || desMatch || compMatch;
	});

	// Sort conversations by latest message/activity timestamp
	const sortedUsers = React.useMemo(() => {
		return [...filteredUsers].sort((a, b) => {
			const msgA = lastMessages[a.id];
			const msgB = lastMessages[b.id];

			const timeA = msgA ? new Date(msgA.createdAt).getTime() : 0;
			const timeB = msgB ? new Date(msgB.createdAt).getTime() : 0;

			if (timeA !== timeB) {
				return timeB - timeA;
			}

			// Default fallback: alphabetical
			return a.name.localeCompare(b.name);
		});
	}, [filteredUsers, lastMessages]);

	if (!currentUser) return null;

	return (
		<div className='min-h-screen bg-gray-50/80'>
			{/* Mobile Top Navigation + Sidebar Trigger */}
			<MobileSidebar currentUser={currentUser} />

			<div className='flex h-screen overflow-hidden pt-[76px] lg:pt-0'>
				{/* Left Desktop Sidebar */}
				<Sidebar currentUser={currentUser} />

				{/* Main Routing Layout */}
				<main className='flex-1 min-w-0 flex p-3 sm:p-5 lg:p-6 bg-linear-to-br from-[#83c8f5]/65 via-[#eff4f9]/85 to-[#83c8f5]/65 overflow-hidden'>
					<div className='flex-1 grid grid-cols-1 md:grid-cols-12 gap-5 h-full overflow-hidden'>
						{/* Conversations List Column */}
						<div
							className={`h-full overflow-hidden md:col-span-5 lg:col-span-4 ${
								selectedChat ? 'hidden md:block' : 'block'
							}`}
						>
							<ChatList
								users={sortedUsers}
								selectedChat={selectedChat}
								onlineUsers={onlineUsers}
								unreadCounts={unreadCounts}
								lastMessages={lastMessages}
								onChatSelect={handleChatSelect}
								onSearchChange={setSearchQuery}
								onMarkAllRead={handleMarkAllRead}
								isMuted={isMuted}
								onToggleMute={handleToggleMute}
							/>
						</div>

						{/* Active Conversation Column */}
						<div
							className={`h-full overflow-hidden md:col-span-7 lg:col-span-8 ${
								selectedChat ? 'block' : 'hidden md:block'
							}`}
						>
							<ChatWindow
								selectedChat={selectedChat}
								messages={messages}
								currentUserId={currentUser.id}
								onlineUsers={onlineUsers}
								typingUsers={typingUsers}
								onSendMessage={handleSendMessage}
								onBack={() => setSelectedChat(null)}
								socket={socket}
								loading={loading}
								error={error}
								onRetry={() =>
									selectedChat &&
									fetchMessages(selectedChat.id)
								}
							/>
						</div>
					</div>
				</main>
			</div>
		</div>
	);
}
