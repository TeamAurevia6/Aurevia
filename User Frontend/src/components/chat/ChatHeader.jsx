import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export default function ChatHeader({ selectedChat, isOnline, isTyping, onBack }) {
  const navigate = useNavigate();

  if (!selectedChat) return null;

  const handleProfileClick = () => {
    navigate(`/profile/${selectedChat.id}`);
  };

  return (
    <div className="flex items-center gap-3 p-4 border-b border-white/40 bg-white/45 backdrop-blur-xl rounded-t-2xl">
      {/* Back Button */}
      <button
        onClick={onBack}
        className="p-2 rounded-xl text-gray-500 hover:text-gray-800 hover:bg-white/40 border border-transparent hover:border-white/20 active:scale-95 transition-all duration-200 cursor-pointer"
        aria-label="Go back"
      >
        <ArrowLeft className="size-5" />
      </button>

      {/* Avatar (Clickable) */}
      <div 
        onClick={handleProfileClick}
        className="relative w-10 h-10 rounded-full bg-linear-to-br from-cyan-400 to-blue-500 flex items-center justify-center text-white font-bold text-sm shadow-md cursor-pointer border border-white/30 shrink-0"
      >
        {selectedChat.avatar ? (
          <img
            src={selectedChat.avatar}
            alt={selectedChat.name}
            className="w-full h-full rounded-full object-cover"
          />
        ) : (
          <span>{selectedChat.name?.[0] || 'U'}</span>
        )}
        
        {/* Online Status Indicator */}
        <span className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${
          isOnline ? 'bg-emerald-500' : 'bg-gray-400'
        }`} />
      </div>

      {/* Info Panel (Clickable) */}
      <div className="flex-1 min-w-0">
        <h3 
          onClick={handleProfileClick}
          className="text-sm font-bold text-gray-900 truncate hover:text-cyan-600 transition-colors cursor-pointer leading-tight"
        >
          {selectedChat.name}
        </h3>
        <p className="text-[10px] text-gray-500 truncate leading-none mt-0.5 font-medium">
          {selectedChat.designation} {selectedChat.company ? `@ ${selectedChat.company}` : ''}
        </p>
        
        {/* Typing and Connection Status text */}
        {isTyping ? (
          <p className="text-[10px] text-cyan-600 font-semibold animate-pulse mt-0.5">Typing...</p>
        ) : (
          <p className={`text-[9px] font-semibold mt-0.5 ${isOnline ? 'text-emerald-600' : 'text-gray-500'}`}>
            {isOnline ? 'Online' : 'Offline'}
          </p>
        )}
      </div>
    </div>
  );
}
