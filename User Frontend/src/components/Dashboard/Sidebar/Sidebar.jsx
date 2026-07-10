import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Home,
  Search,
  MessageCircle,
  Bell,
  Calendar,
  User,
  Settings,
  LogOut,
  PlusSquare,
} from "lucide-react";
import { logout, getCurrentUser } from "../../../services/authService";
import api from "../../../services/api";
import { initSocket, disconnectSocket } from "../../../socket/socket";

const NAV_ITEMS = [
  { label: "Home", icon: Home, path: "/dashboard" },
  { label: "Search", icon: Search, path: "/search" },
  { label: "Chats", icon: MessageCircle, path: "/chats" },
  { label: "Notifications", icon: Bell, path: "/notifications" },
  { label: "Events", icon: Calendar, path: "/events" },
  { label: "Create Post", icon: PlusSquare, path: "/create-post" },
  { label: "Profile", icon: User, path: "/profile/me" },
  { label: "Settings", icon: Settings, path: "/settings" },
];

/**
 * Sidebar — fixed left sidebar for desktop (250px).
 * Features: active route highlighting, hover effects, glass morphic card, logout at bottom.
 */
export default function Sidebar({ currentUser }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);
  const [unreadChatCount, setUnreadChatCount] = useState(0);

  // Fetch unread notification count
  useEffect(() => {
    const fetchUnread = async () => {
      try {
        const res = await api.get("/api/notifications/unread-count");
        setUnreadCount(res.data?.count || 0);
      } catch {
        // Silently fail
      }
    };
    fetchUnread();
    // Refresh count when navigating back from notifications
    const interval = setInterval(fetchUnread, 30000);
    return () => clearInterval(interval);
  }, [location.pathname]);

  // Fetch unread chat count on load and location change
  useEffect(() => {
    const fetchUnreadChat = async () => {
      try {
        const data = await api.chats.getUnreadCount();
        setUnreadChatCount(data?.count || 0);
      } catch {
        // Silently fail
      }
    };
    fetchUnreadChat();
  }, [location.pathname]);

  // Listen to Socket.io events for real-time unread chat count changes
  useEffect(() => {
    const user = getCurrentUser();
    if (!user) return;

    const socketClient = initSocket(user.id);

    const handleNewMessage = (msg) => {
      if (msg.receiverId.toString() === user.id.toString()) {
        // Delay slightly to let the active ChatPage mark it seen if open
        setTimeout(async () => {
          try {
            const data = await api.chats.getUnreadCount();
            setUnreadChatCount(data?.count || 0);
          } catch {}
        }, 100);
      }
    };

    const handleReadReceipt = (data) => {
      if (data.receiverId.toString() === user.id.toString()) {
        setTimeout(async () => {
          try {
            const data = await api.chats.getUnreadCount();
            setUnreadChatCount(data?.count || 0);
          } catch {}
        }, 100);
      }
    };

    const handleConnectionChange = (data) => {
      console.log("Connection change event received via socket in Sidebar:", data);
      window.dispatchEvent(new Event("aurevia_connection_change"));
      window.dispatchEvent(new Event("aurevia_activities_change"));
    };

    socketClient.on("message", handleNewMessage);
    socketClient.on("read-receipt", handleReadReceipt);
    socketClient.on("connection_change", handleConnectionChange);
    socketClient.on("sync_update", handleConnectionChange);

    return () => {
      socketClient.off("message", handleNewMessage);
      socketClient.off("read-receipt", handleReadReceipt);
      socketClient.off("connection_change", handleConnectionChange);
      socketClient.off("sync_update", handleConnectionChange);
    };
  }, []);

  const handleLogout = () => {
    if (sessionStorage.getItem('demoMode')) {
      sessionStorage.removeItem('demoMode');
      sessionStorage.clear();
      
      const { protocol, hostname, port } = window.location;
      let redirectUrl = '';
      if (port) {
        const adminPort = port === '5173' ? '5174' : (port === '5174' ? '5173' : '5174');
        redirectUrl = `${protocol}//${hostname}:${adminPort}/admin/settings`;
      } else {
        if (!hostname.startsWith('admin.')) {
          redirectUrl = `${protocol}//admin.${hostname}/admin/settings`;
        } else {
          redirectUrl = '/admin/settings';
        }
      }

      if (window.opener) {
        window.close();
        // Fallback in case window.close is blocked
        setTimeout(() => {
          window.location.href = redirectUrl;
        }, 100);
      } else {
        window.location.href = redirectUrl;
      }
      return;
    }
    disconnectSocket();
    logout();
    navigate("/login");
  };

  const demoMode = sessionStorage.getItem('demoMode');

  return (
    <aside className="hidden lg:flex flex-col w-62.5 h-screen sticky top-0 bg-white/70 backdrop-blur-xl border-r border-gray-200/60 shadow-[4px_0_24px_rgba(0,0,0,0.03)]">
      {/* Brand */}
      <div className="flex items-center gap-2 px-4 py-4 border-b border-gray-100">
        <img src="/Icon.png" alt="Aurevia" className="h-18 w-auto" />
        <img src="/Name.png" alt="Aurevia" className="h-7 w-auto" />
      </div>

      {/* User mini profile */}
      {/* <div className="px-5 py-4 border-b border-gray-100">
				<div className="flex items-center gap-3">
					<div className="w-10 h-10 rounded-full bg-linear-to-br from-cyan-400 to-blue-600 flex items-center justify-center text-white font-bold text-sm shadow-md">
						{currentUser?.name?.[0] || 'U'}
					</div>
					<div className="min-w-0">
						<p className="text-sm font-semibold text-gray-900 truncate">
							{currentUser?.name || 'User'}
						</p>
						<p className="text-xs text-gray-500 capitalize truncate">
							{currentUser?.role || 'Member'}
						</p>
					</div>
				</div>
			</div> */}

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {NAV_ITEMS.map((item) => {
          const isActive =
            location.pathname === item.path ||
            (item.path === "/dashboard" &&
              location.pathname === "/dashboard") ||
            (item.label === "Profile" &&
              (location.pathname === `/profile/${currentUser?.id}` ||
                location.pathname.startsWith(`/profile/${currentUser?.id}/`)));
          const Icon = item.icon;

          return (
            <button
              key={item.path}
              onClick={() => {
                if (item.label === "Profile" && currentUser?.id) {
                  navigate(`/profile/${currentUser.id}`);
                } else {
                  navigate(item.path);
                }
              }}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group cursor-pointer ${
                isActive
                  ? "bg-linear-to-r from-cyan-500/10 to-blue-500/10 text-cyan-700 shadow-sm border border-cyan-200/40"
                  : "text-gray-600 hover:bg-gray-100/80 hover:text-gray-900"
              }`}
            >
              <Icon
                className={`size-[18px] transition-transform duration-200 group-hover:scale-110 ${
                  isActive
                    ? "text-cyan-600"
                    : "text-gray-400 group-hover:text-gray-600"
                }`}
              />
              <span>{item.label}</span>
              {item.label === "Notifications" && unreadCount > 0 && (
                <span className="ml-auto inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[10px] font-bold bg-linear-to-r from-cyan-500 to-blue-500 text-white shadow-sm">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
              {item.label === "Chats" && unreadChatCount > 0 && (
                <span className="ml-auto inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[10px] font-bold bg-linear-to-r from-cyan-500 to-blue-500 text-white shadow-sm">
                  {unreadChatCount > 99 ? "99+" : unreadChatCount}
                </span>
              )}
              {isActive &&
                item.label !== "Notifications" &&
                item.label !== "Chats" && (
                  <span className="ml-auto w-1.5 h-1.5 rounded-full bg-cyan-500" />
                )}
            </button>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="px-3 py-10 border-t border-gray-100 mt-auto">
        <button
          onClick={handleLogout}
          className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group cursor-pointer ${
            demoMode 
              ? "text-cyan-600 hover:bg-cyan-50 hover:text-cyan-700" 
              : "text-red-500 hover:bg-red-50 hover:text-red-600"
          }`}
        >
          <LogOut className="size-[18px] transition-transform duration-200 group-hover:scale-110" />
          <span>{demoMode ? 'Exit Demo' : 'Logout'}</span>
        </button>
      </div>
    </aside>
  );
}
