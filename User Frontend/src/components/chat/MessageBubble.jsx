import React from 'react';
import { Download, FileText, Image, Video } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

const renderMessageText = (text, location) => {
  const parts = [];
  let lastIndex = 0;
  const regex = /(https?:\/\/[^\/\s]+)?\/posts?\/([a-zA-Z0-9_-]+)/gi;
  let match;

  while ((match = regex.exec(text)) !== null) {
    const matchIndex = match.index;
    const matchText = match[0];
    const postId = match[2];

    if (matchIndex > lastIndex) {
      parts.push(text.substring(lastIndex, matchIndex));
    }

    parts.push(
      <Link
        key={matchIndex}
        to={`/posts/${postId}`}
        state={{ background: location }}
        className="underline font-semibold hover:text-cyan-200"
      >
        {matchText}
      </Link>
    );

    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.substring(lastIndex));
  }

  return parts.length > 0 ? parts : text;
};


export default function MessageBubble({ message, currentUserId, isLastSent }) {
  const location = useLocation();
  const isSender = message.senderId === currentUserId;
  const { text, attachment, createdAt, isSeen } = message;

  // Format timestamp (e.g. "10:30 AM")
  const formatTime = (isoString) => {
    if (!isoString) return '';
    try {
      const date = new Date(isoString);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  };

  const renderAttachment = () => {
    if (!attachment) return null;

    const fileType = attachment.type || '';
    const fileUrl = attachment.data || attachment.url; // Support both base64 or remote URL
    const fileName = attachment.name || 'Attachment';

    // Image preview
    if (fileType.startsWith('image/')) {
      return (
        <div className="mt-2 relative group max-w-xs overflow-hidden rounded-xl border border-white/20 shadow-xs">
          <img
            src={fileUrl}
            alt={fileName}
            className="w-full max-h-56 object-cover transition-transform duration-300 group-hover:scale-105"
          />
          <a
            href={fileUrl}
            download={fileName}
            className="absolute bottom-2 right-2 p-1.5 rounded-lg bg-black/60 hover:bg-black/80 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200"
            title="Download image"
            onClick={(e) => e.stopPropagation()}
          >
            <Download className="size-4" />
          </a>
        </div>
      );
    }

    // Video preview
    if (fileType.startsWith('video/')) {
      return (
        <div className="mt-2 max-w-xs rounded-xl overflow-hidden border border-white/20 shadow-xs">
          <video src={fileUrl} controls className="w-full max-h-56 object-cover" />
        </div>
      );
    }

    // PDF, DOC, and other documents
    return (
      <div className={`mt-2 flex items-center gap-3 p-3 rounded-xl border text-xs max-w-xs ${
        isSender
          ? 'bg-white/10 border-white/20 text-white'
          : 'bg-gray-55/80 border-gray-200 text-gray-800'
      }`}>
        <div className={`p-2 rounded-lg ${isSender ? 'bg-white/20' : 'bg-cyan-50'}`}>
          <FileText className={`size-5 ${isSender ? 'text-white' : 'text-cyan-600'}`} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold truncate" title={fileName}>
            {fileName}
          </p>
          <p className={`text-[10px] ${isSender ? 'text-white/70' : 'text-gray-500'}`}>
            Document
          </p>
        </div>
        <a
          href={fileUrl}
          download={fileName}
          className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
            isSender
              ? 'hover:bg-white/20 text-white'
              : 'hover:bg-gray-100 text-cyan-600'
          }`}
          title="Download file"
          onClick={(e) => e.stopPropagation()}
        >
          <Download className="size-4" />
        </a>
      </div>
    );
  };

  return (
    <div className={`flex flex-col mb-4 ${isSender ? 'items-end' : 'items-start'}`}>
      <div className="flex flex-col max-w-[70%]">
        {/* Glass Bubble Container */}
        <div
          className={`px-4 py-2.5 rounded-2xl shadow-[0_2px_12px_rgba(0,0,0,0.02)] ${
            isSender
              ? 'bg-linear-to-r from-cyan-500/80 to-blue-600/80 backdrop-blur-md text-white rounded-tr-none border border-white/20'
              : 'bg-white/70 backdrop-blur-md text-gray-800 rounded-tl-none border border-white/50'
          }`}
        >
          {/* Message Text */}
          {text && <p className="text-sm font-medium leading-relaxed whitespace-pre-wrap">{renderMessageText(text, location)}</p>}
          
          {/* Attachments */}
          {renderAttachment()}
        </div>

        {/* Timestamp */}
        <span className={`text-[10px] text-gray-400 font-medium mt-1 px-1 ${
          isSender ? 'text-right' : 'text-left'
        }`}>
          {formatTime(createdAt)}
        </span>
      </div>

      {/* Seen / Sent status on the last sent message */}
      {isSender && isLastSent && (
        <span className="text-[10px] font-bold text-gray-400 mt-0.5 mr-1 leading-none">
          {isSeen ? 'Seen' : 'Sent'}
        </span>
      )}
    </div>
  );
}
