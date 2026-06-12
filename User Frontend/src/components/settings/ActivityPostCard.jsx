import React from 'react';
import PostCard from '../Dashboard/Feed/PostCard';

/**
 * ActivityPostCard — Reuses the existing PostCard component
 * to display Liked, Tagged, and User Posts.
 */
export default function ActivityPostCard({
  post,
  currentUser,
  onOpenComments,
  addToast
}) {
  return (
    <div className="w-full transition-all duration-300">
      <PostCard
        post={post}
        currentUser={currentUser}
        onOpenComments={onOpenComments}
        addToast={addToast}
      />
    </div>
  );
}
