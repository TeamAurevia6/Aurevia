import { Link, useNavigate, useLocation } from "react-router-dom";
import { Calendar, LogOut, Sparkles } from "lucide-react";
import { useState } from "react";

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [currentUser] = useState(() => {
    const userStr = localStorage.getItem("user");
    if (userStr) {
      try {
        return JSON.parse(userStr);
      } catch {
        return null;
      }
    }
    return null;
  });

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const isActive = (path) => {
    if (path === "/dashboard") {
      return location.pathname === "/dashboard";
    }
    if (path === "/events") {
      return (
        location.pathname.startsWith("/events") ||
        location.pathname === "/create-event"
      );
    }
    return location.pathname === path;
  };

  const navItems = [{ name: "Events", path: "/events", icon: Calendar }];

  return (
    <aside className="fixed top-0 left-0 h-screen w-64 border-r border-white/10 bg-slate-950 text-white flex flex-col z-30 transition-transform duration-300 md:translate-x-0 -translate-x-full">
      {/* Logo Section */}
      <div className="p-6 border-b border-white/5 flex items-center gap-3">
        <img
          src="/Icon.png"
          alt="Aurevia Logo"
          className="h-8 sm:h-9 md:h-11 lg:h-13 w-auto"
        />

        <img
          src="/Name.png"
          alt="Aurevia Logo"
          className="h-7 sm:h-4 md:h-6 lg:h-8 w-auto invert"
        />
      </div>

      {/* User Info Card */}
      {currentUser && (
        <div className="p-5 mx-4 my-6 bg-white/5 border border-white/10 rounded-2xl flex items-center gap-3">
          <div
            className={`h-10 w-10 rounded-full flex items-center justify-center font-bold text-lg select-none ${
              currentUser.role === "alumni"
                ? "bg-indigo-500 text-white"
                : "bg-cyan-500 text-slate-900"
            }`}
          >
            {currentUser.name.charAt(0)}
          </div>
          <div className="overflow-hidden">
            <h4 className="font-semibold text-sm truncate">
              {currentUser.name}
            </h4>
            <span className="text-xs text-gray-400 capitalize flex items-center gap-1 font-medium">
              <Sparkles size={10} className="text-cyan-400" />
              {currentUser.role}
            </span>
          </div>
        </div>
      )}

      {/* Nav Links */}
      <nav className="flex-1 px-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.path);
          return (
            <Link
              key={item.name}
              to={item.path}
              className={`flex items-center gap-3.5 px-4 py-3.5 rounded-xl text-sm font-semibold tracking-wide transition-all duration-200 cursor-pointer ${
                active
                  ? "bg-linear-to-r from-cyan-500/20 to-indigo-500/10 border-l-4 border-cyan-400 text-cyan-300 shadow-[0_0_15px_rgba(34,211,238,0.1)]"
                  : "text-gray-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              <Icon
                size={18}
                className={active ? "text-cyan-400" : "text-gray-400"}
              />
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* Logout Section */}
      <div className="p-4 border-t border-white/5">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3.5 px-4 py-3.5 rounded-xl text-sm font-semibold text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors duration-200 cursor-pointer"
        >
          <LogOut size={18} />
          Log Out
        </button>
      </div>
    </aside>
  );
}
