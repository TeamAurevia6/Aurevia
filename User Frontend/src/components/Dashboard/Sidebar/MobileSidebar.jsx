import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Home,
  Search,
  MessageCircle,
  Bell,
  Calendar,
  PlusSquare,
  User,
  Settings,
  LogOut,
  Menu,
  X,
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
 * MobileSidebar — hamburger-triggered slide-in drawer for mobile.
 */
export default function MobileSidebar({ currentUser }) {
  const [isOpen, setIsOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  // Prevent background scrolling when sidebar is open on mobile
  useEffect(() => {
    if (isOpen) {
      const originalStyle = window.getComputedStyle(document.body).overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = originalStyle;
      };
    }
  }, [isOpen]);
  const [unreadChatCount, setUnreadChatCount] = useState(0);
  const location = useLocation();
  const navigate = useNavigate();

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
  }, [location.pathname]);

  // Fetch unread chat count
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
      console.log("Connection change event received via socket in MobileSidebar:", data);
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

  const handleNav = (path) => {
    navigate(path);
    setIsOpen(false);
  };

  const demoMode = sessionStorage.getItem('demoMode');

  return (
    <>
      {/* Top bar with hamburger */}
      <header className="lg:hidden fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-4 py-3 bg-white/80 backdrop-blur-xl border-b border-gray-200/60 shadow-sm">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsOpen(true)}
            className="p-2 rounded-xl hover:bg-gray-100 transition-colors"
            aria-label="Open menu"
          >
            <Menu className="size-5 text-gray-700" />
          </button>
          <img src="/Icon.png" alt="Aurevia" className="h-10 w-auto" />
          <img src="/Name.png" alt="Aurevia" className="h-6 w-auto" />
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate("/notifications")}
            className="p-2 rounded-xl hover:bg-gray-100 transition-colors relative"
          >
            <Bell className="size-5 text-gray-600" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 inline-flex items-center justify-center min-w-[16px] h-4 px-1 rounded-full text-[9px] font-bold bg-linear-to-r from-cyan-500 to-blue-500 text-white shadow-sm">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </button>
          <button
            onClick={() =>
              currentUser?.id && navigate(`/profile/${currentUser.id}`)
            }
            className="w-8 h-8 rounded-full overflow-hidden border border-cyan-500/20 bg-linear-to-br from-cyan-400 to-blue-600 flex items-center justify-center text-white font-bold text-xs hover:opacity-85 transition-opacity cursor-pointer shrink-0"
          >
            {(currentUser?.avatar || currentUser?.profileImage) ? (
              <img
                src={currentUser.avatar || currentUser.profileImage}
                alt={currentUser.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <span>
                {currentUser?.name
                  ? currentUser.name
                      .split(' ')
                      .map((w) => w[0])
                      .join('')
                      .slice(0, 2)
                      .toUpperCase()
                  : 'U'}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Backdrop overlay */}
      {isOpen && (
        <div
          className="lg:hidden fixed inset-0 z-60 bg-black/40 backdrop-blur-sm transition-opacity duration-300"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Slide drawer */}
      <div
        className={`lg:hidden fixed top-0 left-0 bottom-0 z-70 w-70 bg-white shadow-2xl transform transition-transform duration-300 ease-out ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Drawer header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2.5">
            <img src="/Icon.png" alt="Aurevia" className="h-10 w-auto" />
            <img src="/Name.png" alt="Aurevia" className="h-6 w-auto" />
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
            aria-label="Close menu"
          >
            <X className="size-5 text-gray-500" />
          </button>
        </div>

        {/* Nav items */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const isActive =
              location.pathname === item.path ||
              (item.label === "Profile" &&
                (location.pathname === `/profile/${currentUser?.id}` ||
                  location.pathname.startsWith(
                    `/profile/${currentUser?.id}/`,
                  )));
            const Icon = item.icon;

            return (
              <button
                key={item.path}
                onClick={() =>
                  handleNav(
                    item.label === "Profile" && currentUser?.id
                      ? `/profile/${currentUser.id}`
                      : item.path,
                  )
                }
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? "bg-linear-to-r from-cyan-500/10 to-blue-500/10 text-cyan-700 border border-cyan-200/40"
                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                }`}
              >
                <Icon
                  className={`size-4.5 ${
                    isActive ? "text-cyan-600" : "text-gray-400"
                  }`}
                />
                <span>{item.label}</span>
                {item.label === "Notifications" && unreadCount > 0 && (
                  <span className="ml-auto inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full text-[10px] font-bold bg-linear-to-r from-cyan-500 to-blue-500 text-white shadow-sm">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
                {item.label === "Chats" && unreadChatCount > 0 && (
                  <span className="ml-auto inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[10px] font-bold bg-linear-to-r from-cyan-500 to-blue-500 text-white shadow-sm">
                    {unreadChatCount > 99 ? "99+" : unreadChatCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="px-3 py-4 border-t border-gray-100">
          <button
            onClick={handleLogout}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer ${
              demoMode
                ? "text-cyan-600 hover:bg-cyan-50"
                : "text-red-500 hover:bg-red-50"
            }`}
          >
            <LogOut className="size-4.5" />
            <span>{demoMode ? 'Exit Demo' : 'Logout'}</span>
          </button>
        </div>
      </div>
    </>
  );
}
