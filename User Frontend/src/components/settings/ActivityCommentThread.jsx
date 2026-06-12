import React from 'react';
import { MessageSquare, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import CommentItem from '../Dashboard/Comments/CommentItem';

/**
 * ActivityCommentThread — Renders comment threads inside the Activities log.
 *
 * Props:
 *   thread      – thread details containing comment content, replies, post info
 *   currentUser – logged-in user
 *   addToast    – function (toast helper)
 */
export default function ActivityCommentThread({ thread, currentUser, addToast }) {
  const navigate = useNavigate();

  // Transform comment data to match CommentItem expectations
  const commentData = {
    _id: thread._id,
    user: thread.user || { id: currentUser?.id, name: currentUser?.name },
    content: thread.content,
    createdAt: thread.createdAt,
    likes: thread.likes || 0,
    replies: thread.replies || []
  };

  return (
    <div className="bg-white/45 backdrop-blur-md border border-white/50 rounded-2xl p-5 shadow-xs hover:bg-white/65 hover:shadow-sm transition-all duration-300">
      
      {/* Header Post Reference */}
      <div className="flex items-center justify-between gap-3 mb-3 border-b border-gray-100/60 pb-3">
        <div className="flex items-center gap-2 text-[10px] font-extrabold text-gray-400 uppercase tracking-wider">
          <MessageSquare className="size-3.5 text-cyan-500" />
          <span>Commented on {thread.postAuthor}'s post</span>
        </div>
        <button
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-1 text-[10px] font-extrabold text-cyan-600 hover:text-cyan-700 transition-colors cursor-pointer"
        >
          <span>View Post</span>
          <ArrowRight className="size-3" />
        </button>
      </div>

      <p className="text-xs text-gray-500 italic mb-4 line-clamp-1 border-l-2 border-cyan-100 pl-3.5 bg-gray-50/30 py-1 rounded-r-lg font-medium">
        "{thread.postTitle}"
      </p>

      {/* Reusable Comment System Component */}
      <div className="pl-1">
        <CommentItem
          comment={commentData}
          postUserId={null}
          currentUser={currentUser}
          addToast={addToast}
          onReply={() => {}}
          onDelete={() => {}}
          onPin={() => {}}
          onEdit={() => {}}
        />
      </div>
    </div>
  );
}
