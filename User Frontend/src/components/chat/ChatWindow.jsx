import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageCircle, Search, AlertCircle, RefreshCw } from 'lucide-react';
import ChatHeader from './ChatHeader';
import MessageBubble from './MessageBubble';
import MessageInput from './MessageInput';

export default function ChatWindow({
  selectedChat,
  messages,
  currentUserId,
  onlineUsers,
  typingUsers,
  onSendMessage,
  onBack,
  socket,
  loading,
  error,
  onRetry,
}) {
  const navigate = useNavigate();
  const messagesEndRef = useRef(null);

  // Auto scroll to latest message
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  // Render Empty State
  if (!selectedChat) {
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-[400px] p-6 bg-white/40 backdrop-blur-xl border border-white/40 rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.04)] text-center">
        <div className="w-16 h-16 rounded-full bg-cyan-500/10 flex items-center justify-center text-cyan-600 mb-4 border border-cyan-500/20 shadow-inner">
          <MessageCircle className="size-8" />
        </div>
        
        <h3 className="text-lg font-bold text-gray-900 mb-1">
          Select a chat to start messaging
        </h3>
        
        <p className="text-xs text-gray-500 font-semibold mb-6 max-w-[280px]">
          Connect with students and alumni instantly
        </p>
        
        <button
          onClick={() => navigate('/search')}
          className="flex items-center gap-2 px-5 py-3 rounded-xl bg-linear-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-xs font-bold text-white shadow-[0_4px_14px_rgba(6,182,212,0.3)] hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
        >
          <Search className="size-4" />
          <span>Go to Search</span>
        </button>
      </div>
    );
  }

  const isOnline = onlineUsers.includes(selectedChat.id.toString());
  const isTyping = !!typingUsers[selectedChat.id];

  return (
    <div className="flex flex-col h-full bg-white/40 backdrop-blur-xl border border-white/40 rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.04)] overflow-hidden">
      {/* Header */}
      <ChatHeader
        selectedChat={selectedChat}
        isOnline={isOnline}
        isTyping={isTyping}
        onBack={onBack}
      />

      {/* Messages List Area */}
      <div className="flex-1 overflow-y-auto p-4 custom-scrollbar bg-slate-50/25">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-full">
            <div className="size-8 border-3 border-cyan-500 border-t-transparent rounded-full animate-spin mb-3"></div>
            <p className="text-xs text-gray-500 font-semibold">Loading messages...</p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center h-full text-center px-4">
            <AlertCircle className="size-8 text-red-500 mb-2" />
            <p className="text-sm font-bold text-gray-800 mb-3">{error}</p>
            <button
              onClick={onRetry}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-cyan-700 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/20 rounded-xl transition-all cursor-pointer"
            >
              <RefreshCw className="size-3.5" />
              Retry
            </button>
          </div>
        ) : messages.length > 0 ? (
          <>
            {messages.map((message, index) => {
              const isLastSent =
                message.senderId === currentUserId &&
                index === messages.filter((m) => m.senderId === currentUserId).map((m) => messages.indexOf(m)).pop();

              return (
                <MessageBubble
                  key={message._id || message.id || index}
                  message={message}
                  currentUserId={currentUserId}
                  isLastSent={isLastSent}
                />
              );
            })}
            <div ref={messagesEndRef} />
          </>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="p-3 bg-cyan-500/5 rounded-full border border-cyan-500/10 mb-2">
              <MessageCircle className="size-6 text-cyan-600/70" />
            </div>
            <p className="text-xs text-gray-400 font-semibold italic">Say hello to start the conversation!</p>
          </div>
        )}
      </div>

      {/* Input */}
      <MessageInput
        onSendMessage={onSendMessage}
        currentUserId={currentUserId}
        receiverId={selectedChat.id}
        socket={socket}
      />
    </div>
  );
}
