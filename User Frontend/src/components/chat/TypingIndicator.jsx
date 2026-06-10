import React from 'react';

export default function TypingIndicator() {
  return (
    <div className="flex items-center gap-2 text-xs text-cyan-600 font-medium px-1 py-0.5 animate-pulse">
      <div className="flex gap-1 items-center">
        <span className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
        <span className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
        <span className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-bounce"></span>
      </div>
      <span>Typing...</span>
    </div>
  );
}
