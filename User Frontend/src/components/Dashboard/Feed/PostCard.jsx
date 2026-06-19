import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from 'sonner';
import {
  Heart,
  MessageCircle,
  Share2,
  MoreHorizontal,
  UserPlus,
  Bookmark,
  BookmarkX,
  Flag,
  Ban,
  UserMinus,
  Clock,
} from "lucide-react";
import api from "../../../services/api";
import ReportReasonModal from "../../shared/ReportReasonModal";
import { copyPostLink } from "../../../utils/copyPostLink";
import { sharePost } from "../../../utils/sharePost";

import { mockActivities } from "../../../data/activities";
import { getUserById } from "../../../utils/selectors";
import TaggedUsersList from "./TaggedUsersList";

/**
 * PostCard — renders a single post in the feed.
 *
 * Props:
 *   post         – post data object
 *   currentUser  – logged-in user
 *   onOpenComments – (post) => void  — opens comment modal
 *   onSync       – (userId) => void  — send sync request
 *   addToast     – toast notification helper
 */
export default function PostCard({
  post,
  currentUser,
  onOpenComments,
  onSync,
  addToast,
}) {
  const navigate = useNavigate();
  const [liked, setLiked] = useState(() => {
    try {
      let stored = localStorage.getItem("aurevia_likes");
      if (!stored) {
        const userStr =
          localStorage.getItem("user") || sessionStorage.getItem("user");
        const myUser = userStr ? JSON.parse(userStr) : null;
        if (myUser) {
          const userKey = myUser.id.toString();
          const activitiesData =
            mockActivities[userKey] || mockActivities["u_student_1"];
          const initialLikes = activitiesData ? activitiesData.likes || [] : [];
          localStorage.setItem("aurevia_likes", JSON.stringify(initialLikes));
          stored = JSON.stringify(initialLikes);
        }
      }
      const likedPosts = JSON.parse(stored || "[]");
      return likedPosts.some((p) => p.id?.toString() === post.id?.toString());
    } catch (e) {
      return false;
    }
  });
  const [likeCount, setLikeCount] = useState(post.likes || 0);
  const [showMenu, setShowMenu] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);

  const handleReportSubmit = async (reason) => {
    try {
      await api.post(`/api/posts/${post.id}/report`, { reason });
      if (currentUser?.id) {
        const key = `aurevia_reported_posts_${currentUser.id}`;
        const reported = JSON.parse(localStorage.getItem(key) || "[]");
        if (!reported.includes(post.id.toString())) {
          reported.push(post.id.toString());
          localStorage.setItem(key, JSON.stringify(reported));
        }
      }
      addToast?.("Post reported successfully", "info");
      window.dispatchEvent(new Event("aurevia_posts_change"));
    } catch (err) {
      addToast?.("Failed to report post", "error");
    }
  };
  const authorId = post.user?.id || post.user?._id || post.userId;
  const getStatusKey = () =>
    currentUser && authorId
      ? `aurevia_conn_${currentUser.id}_${authorId}`
      : null;

  const [connStatus, setConnStatus] = useState(() => {
    if (authorId) {
      const blockedIds = JSON.parse(
        localStorage.getItem("aurevia_blocked_user_ids") || "[]",
      );
      if (blockedIds.includes(authorId.toString())) {
        return "blocked";
      }
    }
    const key =
      currentUser && authorId
        ? `aurevia_conn_${currentUser.id}_${authorId}`
        : null;
    if (key) {
      const stored = localStorage.getItem(key);
      if (stored) return stored;
    }
    if (authorId) {
      const foundProfile = getUserById(authorId);
      if (foundProfile) {
        return foundProfile.connectionStatus === "synced"
          ? "connected"
          : foundProfile.connectionStatus === "pending"
            ? "requested"
            : "none";
      }
    }
    return post.user?.isFollowed ? "connected" : "none";
  });

  const [isSaved, setIsSaved] = useState(() => {
    try {
      const savedIds = JSON.parse(
        localStorage.getItem("aurevia_saved_posts") || "[]",
      );
      return savedIds.includes(post.id?.toString());
    } catch (e) {
      return false;
    }
  });
  const menuRef = useRef(null);

  useEffect(() => {
    try {
      const savedIds = JSON.parse(
        localStorage.getItem("aurevia_saved_posts") || "[]",
      );
      setIsSaved(savedIds.includes(post.id?.toString()));
    } catch (e) {
      setIsSaved(false);
    }
  }, [post.id]);

  // Close menu on outside click
  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setShowMenu(false);
      }
    };
    if (showMenu) document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [showMenu]);

  // Listen for connection changes
  useEffect(() => {
    const updateStatus = () => {
      if (authorId) {
        const blockedIds = JSON.parse(
          localStorage.getItem("aurevia_blocked_user_ids") || "[]",
        );
        if (blockedIds.includes(authorId.toString())) {
          setConnStatus("blocked");
          return;
        }
      }
      const key = getStatusKey();
      if (key) {
        const stored = localStorage.getItem(key);
        if (stored) {
          setConnStatus(stored);
          return;
        }
      }
      if (authorId) {
        const foundProfile = getUserById(authorId);
        if (foundProfile) {
          const mapped =
            foundProfile.connectionStatus === "synced"
              ? "connected"
              : foundProfile.connectionStatus === "pending"
                ? "requested"
                : "none";
          setConnStatus(mapped);
          return;
        }
      }
      setConnStatus(post.user?.isFollowed ? "connected" : "none");
    };

    updateStatus();

    window.addEventListener("aurevia_connection_change", updateStatus);
    return () => {
      window.removeEventListener("aurevia_connection_change", updateStatus);
    };
  }, [authorId, currentUser, post.user?.isFollowed]);

  const handleLike = () => {
    if (
      currentUser &&
      currentUser.suspendedUntil &&
      new Date(currentUser.suspendedUntil) > new Date()
    ) {
      addToast?.("Your account is suspended. Action disabled.", "error");
      return;
    }
    if (sessionStorage.getItem('demoMode')) {
      toast.error('You are in Demo Mode. Changes are disabled.');
    }
    const willLike = !liked;
    setLiked(willLike);
    setLikeCount((prev) => (willLike ? prev + 1 : Math.max(0, prev - 1)));

    try {
      const key = "aurevia_likes";
      let existing = JSON.parse(localStorage.getItem(key) || "[]");
      if (willLike) {
        if (!existing.some((p) => p.id?.toString() === post.id?.toString())) {
          existing.unshift(post);
        }
      } else {
        existing = existing.filter(
          (p) => p.id?.toString() !== post.id?.toString(),
        );
      }
      localStorage.setItem(key, JSON.stringify(existing));
      window.dispatchEvent(new Event("aurevia_activities_change"));
    } catch (e) {
      console.error("Failed to update likes activity", e);
    }
  };

  const handleSync = async () => {
    if (
      currentUser &&
      currentUser.suspendedUntil &&
      new Date(currentUser.suspendedUntil) > new Date()
    ) {
      addToast?.("Your account is suspended. Action disabled.", "error");
      return;
    }
    try {
      await api.post("/api/connections/request", { receiverId: authorId });
      const key = getStatusKey();
      if (key) {
        localStorage.setItem(key, "requested");
      }
      setConnStatus("requested");
      addToast?.("Sync request sent!", "success");
      window.dispatchEvent(new Event("aurevia_connection_change"));
      onSync?.(authorId);
    } catch (err) {
      console.error("Error sending sync request:", err);
      addToast?.("Failed to send request", "error");
    }
  };

  const handleMenuAction = async (action) => {
    setShowMenu(false);
    if (
      currentUser &&
      currentUser.suspendedUntil &&
      new Date(currentUser.suspendedUntil) > new Date()
    ) {
      addToast?.("Your account is suspended. Action disabled.", "error");
      return;
    }
    switch (action) {
      case "save":
        try {
          await api.post("/api/posts/save", { postId: post.id });
          setIsSaved(true);
          addToast?.("Post saved", "success");
        } catch (err) {
          console.error("Error saving post:", err);
          addToast?.("Failed to save post", "error");
        }
        break;
      case "unsave":
        try {
          await api.delete(`/api/posts/unsave/${post.id}`);
          setIsSaved(false);
          addToast?.("Post removed from saved", "success");
        } catch (err) {
          console.error("Error unsaving post:", err);
          addToast?.("Failed to remove post from saved", "error");
        }
        break;
      case "report":
        setIsReportModalOpen(true);
        break;
      case "block":
        try {
          const key = getStatusKey();
          if (key) {
            localStorage.setItem(key, "blocked");
          }
          if (authorId) {
            const blockedIds = JSON.parse(
              localStorage.getItem("aurevia_blocked_user_ids") || "[]",
            );
            if (!blockedIds.includes(authorId.toString())) {
              blockedIds.push(authorId.toString());
              localStorage.setItem(
                "aurevia_blocked_user_ids",
                JSON.stringify(blockedIds),
              );
            }
          }
          setConnStatus("none");
          addToast?.("User blocked", "info");
          window.dispatchEvent(new Event("aurevia_connection_change"));
          window.dispatchEvent(new Event("aurevia_blocked_users_change"));
        } catch (err) {
          console.error("Error blocking user:", err);
        }
        break;
      case "unsync":
        try {
          await api.post("/api/connections/respond", {
            senderId: authorId,
            action: "unsync",
          });
          const key = getStatusKey();
          if (key) {
            localStorage.setItem(key, "none");
          }
          setConnStatus("none");
          addToast?.("Unsynced successfully", "info");
          window.dispatchEvent(new Event("aurevia_connection_change"));
        } catch (err) {
          console.error("Error unsyncing:", err);
          addToast?.("Failed to unsync", "error");
        }
        break;
      default:
        break;
    }
  };

  const initials = post.user?.name
    ? post.user.name
        .split(" ")
        .map((w) => w[0])
        .join("")
        .slice(0, 2)
    : "?";

  const isOwnPost =
    post.userId?.toString() === currentUser?.id?.toString() ||
    post.user?.id?.toString() === currentUser?.id?.toString() ||
    post.user?._id?.toString() === currentUser?.id?.toString();

  return (
    <article
      className={`rounded-2xl shadow-sm border overflow-visible transition-shadow duration-300 bg-white/70 backdrop-blur-xl border-cyan-200/40 hover:bg-white/80 hover:shadow-lg ${showMenu ? "relative z-30" : "relative z-10"}`}
    >
      {/* Header */}
      <div className="flex items-start justify-between px-5 pt-5 pb-3">
        <div
          onClick={() => authorId && navigate(`/profile/${authorId}`)}
          className="flex items-center gap-3 min-w-0 cursor-pointer group/author hover:opacity-90"
        >
          {/* Avatar */}
          {post.user?.avatar ? (
            <img
              src={post.user.avatar}
              alt={post.user.name}
              className="w-11 h-11 rounded-full object-cover ring-2 ring-gray-100 group-hover/author:ring-cyan-200 transition-all"
            />
          ) : (
            <div className="w-11 h-11 rounded-full bg-linear-to-br from-violet-400 to-indigo-600 flex items-center justify-center text-white font-semibold text-sm ring-2 ring-gray-100 shrink-0 group-hover/author:ring-cyan-200 transition-all">
              {initials}
            </div>
          )}

          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-gray-900 truncate group-hover/author:text-cyan-600 transition-colors">
              {post.user?.name}
            </h3>
            <p className="text-xs text-gray-500 truncate">
              {post.user?.bio || post.user?.designation}
            </p>
            <p className="text-[11px] text-gray-400 mt-0.5">{post.createdAt}</p>
          </div>
        </div>

        {/* Top right action */}
        <div className="relative shrink-0 ml-2" ref={menuRef}>
          {isOwnPost ? (
            <>
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                aria-label="Post options"
              >
                <MoreHorizontal className="size-5 text-gray-400" />
              </button>

              {showMenu && (
                <div className="absolute right-0 top-full mt-1 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-1.5 z-20 animate-in fade-in slide-in-from-top-2 duration-200">
                  <button
                    onClick={() => {
                      copyPostLink(post.id, addToast);
                      setShowMenu(false);
                    }}
                    className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer text-left font-medium"
                  >
                    <span>Copy Post Link</span>
                  </button>
                </div>
              )}
            </>
          ) : connStatus === "connected" ? (
            <>
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                aria-label="Post options"
              >
                <MoreHorizontal className="size-5 text-gray-400" />
              </button>

              {showMenu && (
                <div className="absolute right-0 top-full mt-1 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-1.5 z-20 animate-in fade-in slide-in-from-top-2 duration-200">
                  {[
                    isSaved
                      ? {
                          action: "unsave",
                          icon: BookmarkX,
                          label: "Unsave",
                        }
                      : {
                          action: "save",
                          icon: Bookmark,
                          label: "Save",
                        },

                    {
                      action: "report",
                      icon: Flag,
                      label: "Report",
                    },
                    {
                      action: "block",
                      icon: Ban,
                      label: "Block",
                    },
                    {
                      action: "unsync",
                      icon: UserMinus,
                      label: "Unsync",
                    },
                  ].map((item) => (
                    <button
                      key={item.action}
                      onClick={() => handleMenuAction(item.action)}
                      className={`w-full flex items-center gap-3 px-4 py-2 text-sm hover:bg-gray-50 transition-colors cursor-pointer ${
                        item.action === "block" || item.action === "report"
                          ? "text-red-500 hover:bg-red-50"
                          : "text-gray-700"
                      }`}
                    >
                      <item.icon className="size-4" />
                      <span>{item.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </>
          ) : connStatus === "requested" ? (
            <button
              disabled
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-gray-400 bg-gray-50 border border-gray-200 rounded-lg cursor-not-allowed"
            >
              <Clock className="size-3.5" />
              Requested
            </button>
          ) : connStatus === "blocked" ? (
            <button
              disabled
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-gray-400 bg-gray-50 border border-gray-200 rounded-lg cursor-not-allowed"
            >
              <Ban className="size-3.5 text-red-400" />
              Blocked
            </button>
          ) : (
            <button
              onClick={handleSync}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-cyan-600 bg-cyan-50 hover:bg-cyan-100 rounded-lg transition-colors cursor-pointer"
            >
              <UserPlus className="size-3.5" />
              Sync
            </button>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="px-5 pb-3">
        <p className="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap">
          {post.content}
        </p>
        <TaggedUsersList post={post} />
        {post.image && (
          <img
            src={post.image}
            alt="Post"
            className="mt-3 rounded-xl w-full max-h-96 object-cover"
          />
        )}
      </div>

      {/* Stats */}
      <div className="flex items-center justify-between px-5 py-2 text-xs text-gray-400 border-t border-gray-50">
        <span>
          {likeCount} {likeCount === 1 ? "like" : "likes"}
        </span>
        <span>{post.comments} comments</span>
      </div>

      {/* Action buttons */}
      <div className="flex items-center border-t border-gray-100">
        <button
          onClick={handleLike}
          className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-medium transition-all duration-200 hover:bg-gray-50 cursor-pointer ${
            liked ? "text-red-500" : "text-gray-500"
          }`}
        >
          <Heart
            className={`size-[18px] transition-transform duration-200 ${
              liked ? "fill-red-500 scale-110" : ""
            }`}
          />
          <span>Like</span>
        </button>

        <button
          onClick={() => {
            if (
              currentUser &&
              currentUser.suspendedUntil &&
              new Date(currentUser.suspendedUntil) > new Date()
            ) {
              addToast?.(
                "Your account is suspended. Action disabled.",
                "error",
              );
              return;
            }
            onOpenComments?.(post);
          }}
          className="flex-1 flex items-center justify-center gap-2 py-3 text-sm font-medium text-gray-500 hover:bg-gray-50 hover:text-cyan-600 transition-all duration-200 cursor-pointer"
        >
          <MessageCircle className="size-[18px]" />
          <span>Comment</span>
        </button>

        <button
          onClick={() => {
            if (
              currentUser &&
              currentUser.suspendedUntil &&
              new Date(currentUser.suspendedUntil) > new Date()
            ) {
              addToast?.(
                "Your account is suspended. Action disabled.",
                "error",
              );
              return;
            }
            sharePost(post.id, addToast);
          }}
          className="flex-1 flex items-center justify-center gap-2 py-3 text-sm font-medium text-gray-500 hover:bg-gray-50 hover:text-blue-600 transition-all duration-200 cursor-pointer"
        >
          <Share2 className="size-[18px]" />
          <span>Share</span>
        </button>
      </div>
      <ReportReasonModal 
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        onSubmit={handleReportSubmit}
        title="Report Post"
      />
    </article>
  );
}
