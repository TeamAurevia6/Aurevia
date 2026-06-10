import React, { useState, useEffect, useRef } from 'react';
import { MoreVertical, CheckCheck, BellOff, Bell } from 'lucide-react';
import api from '../../services/api';

export default function ChatOptionsMenu({ onMarkAllRead, isMuted, onToggleMute }) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleMarkRead = async () => {
    try {
      await api.chats.readAll();
      if (onMarkAllRead) onMarkAllRead();
      setIsOpen(false);
    } catch (err) {
      console.error("Failed to mark all as read:", err);
    }
  };

  const handleMuteToggle = async () => {
    try {
      await api.chats.mute();
      if (onToggleMute) onToggleMute();
      setIsOpen(false);
    } catch (err) {
      console.error("Failed to toggle mute status:", err);
    }
  };

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="p-2 rounded-xl text-gray-500 hover:text-gray-800 hover:bg-white/40 border border-transparent hover:border-white/20 active:scale-95 transition-all duration-200 cursor-pointer"
        aria-label="Chat options menu"
      >
        <MoreVertical className="size-5" />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-48 rounded-2xl border border-white/50 bg-white/70 backdrop-blur-xl shadow-lg py-1.5 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
          <button
            onClick={handleMarkRead}
            className="w-full flex items-center gap-2.5 px-4 py-2.5 text-left text-xs font-semibold text-gray-700 hover:bg-cyan-500/10 hover:text-cyan-700 transition-colors cursor-pointer"
          >
            <CheckCheck className="size-4 text-cyan-600" />
            <span>Mark All as Read</span>
          </button>
          
          <button
            onClick={handleMuteToggle}
            className="w-full flex items-center gap-2.5 px-4 py-2.5 text-left text-xs font-semibold text-gray-700 hover:bg-cyan-500/10 hover:text-cyan-700 transition-colors border-t border-gray-100/30 cursor-pointer"
          >
            {isMuted ? (
              <>
                <Bell className="size-4 text-cyan-600" />
                <span>Unmute Notifications</span>
              </>
            ) : (
              <>
                <BellOff className="size-4 text-red-500/80" />
                <span>Mute Notifications</span>
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
