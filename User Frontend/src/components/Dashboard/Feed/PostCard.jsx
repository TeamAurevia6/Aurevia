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
import { formatTimeAgo } from "../../../utils/formatTimeAgo";
import TaggedUsersList from "./TaggedUsersList";
import ImageModal from "../../shared/ImageModal";
import PostMediaSlider from "../../shared/PostMediaSlider";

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
  const [liked, setLiked] = useState(() => !!post.isLiked);
  const [likeCount, setLikeCount] = useState(post.likes || 0);
  const [showMenu, setShowMenu] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  const handleReportSubmit = async (reason) => {
    try {
      await api.post(`/api/posts/${post.id}/report`, { reason });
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
    if (post.user?.connectionStatus === "blocked") {
      return "blocked";
    }
    return post.user?.isConnected ? "connected" : "none";
  });

  const [isSaved, setIsSaved] = useState(() => !!post.isSaved);
  const menuRef = useRef(null);

  useEffect(() => {
    setIsSaved(!!post.isSaved);
    setLiked(!!post.isLiked);
    setLikeCount(post.likes || 0);
    setConnStatus(post.user?.connectionStatus === "blocked" ? "blocked" : post.user?.isConnected ? "connected" : "none");
  }, [post]);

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
    const updateStatus = async () => {
      if (authorId) {
        try {
          const res = await api.get(`/api/profile/${authorId}`);
          if (res.data) {
            const mapped = res.data.connectionStatus === "synced"
              ? "connected"
              : res.data.connectionStatus === "pending" || res.data.connectionStatus === "requested"
                ? "requested"
                : res.data.connectionStatus === "blocked"
                  ? "blocked"
                  : "none";
            setConnStatus(mapped);
          }
        } catch (e) {
          console.error("Failed to update post card user status from DB:", e);
        }
      }
    };

    updateStatus();

    window.addEventListener("aurevia_connection_change", updateStatus);
    return () => {
      window.removeEventListener("aurevia_connection_change", updateStatus);
    };
  }, [authorId]);

  const handleLike = async () => {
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
      await api.post(`/api/posts/${post.id}/like`);
      window.dispatchEvent(new Event("aurevia_activities_change"));
    } catch (e) {
      console.error("Failed to update post like in DB:", e);
      // Revert state
      setLiked(!willLike);
      setLikeCount((prev) => (!willLike ? prev + 1 : Math.max(0, prev - 1)));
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
      setConnStatus("requested");
      addToast?.("Sync request sent!", "success");
      window.dispatchEvent(new Event("aurevia_connection_change"));
      onSync?.(authorId);
    } catch (err) {
      console.error("Error sending sync request:", err);
      const errMsg = err.response?.data?.message || '';
      if (errMsg.includes('already sent you a sync request')) {
        addToast?.(errMsg, "info");
      } else {
        addToast?.("Failed to send request", "error");
      }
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
          await api.post("/api/connections/respond", { senderId: authorId, action: "block" });
          setConnStatus("blocked");
          addToast?.("User blocked", "info");
          window.dispatchEvent(new Event("aurevia_connection_change"));
          window.dispatchEvent(new Event("aurevia_blocked_users_change"));
        } catch (err) {
          console.error("Error blocking user:", err);
          addToast?.("Failed to block user", "error");
        }
        break;
      case "unsync":
        try {
          await api.post("/api/connections/respond", {
            senderId: authorId,
            action: "unsync",
          });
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
              {post.user?.designation || post.user?.bio}
            </p>
            <p className="text-[11px] text-gray-400 mt-0.5">{formatTimeAgo(post.createdAt)}</p>
          </div>
        </div>

        {/* Top right action */}
        <div className="relative shrink-0 ml-2" ref={menuRef}>
          <div className="flex items-center gap-2">
            {/* Sync state buttons if not own post */}
            {!isOwnPost && (
              <>
                {connStatus === "requested" && (
                  <button
                    disabled
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-gray-400 bg-gray-50 border border-gray-200 rounded-lg cursor-not-allowed"
                  >
                    <Clock className="size-3.5" />
                    Requested
                  </button>
                )}
                {connStatus === "blocked" && (
                  <button
                    disabled
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-gray-400 bg-gray-50 border border-gray-200 rounded-lg cursor-not-allowed"
                  >
                    <Ban className="size-3.5 text-red-400" />
                    Blocked
                  </button>
                )}
                {connStatus === "none" && (
                  <button
                    onClick={handleSync}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-cyan-600 bg-cyan-50 hover:bg-cyan-100 rounded-lg transition-colors cursor-pointer"
                  >
                    <UserPlus className="size-3.5" />
                    Sync
                  </button>
                )}
              </>
            )}

            {/* Options menu (3-dot) */}
            {(isOwnPost || connStatus !== "blocked") && (
              <div className="relative">
                <button
                  onClick={() => setShowMenu(!showMenu)}
                  className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                  aria-label="Post options"
                >
                  <MoreHorizontal className="size-5 text-gray-400" />
                </button>

                {showMenu && (
                  <div className="absolute right-0 top-full mt-1 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-1.5 z-20 animate-in fade-in slide-in-from-top-2 duration-200">
                    {isOwnPost ? (
                      <button
                        onClick={() => {
                          copyPostLink(post.id, addToast);
                          setShowMenu(false);
                        }}
                        className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer text-left font-medium"
                      >
                        <span>Copy Post Link</span>
                      </button>
                    ) : (
                      [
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
                        connStatus === "connected" && {
                          action: "unsync",
                          icon: UserMinus,
                          label: "Unsync",
                        },
                      ]
                        .filter(Boolean)
                        .map((item) => (
                          <button
                            key={item.action}
                            onClick={() => handleMenuAction(item.action)}
                            className={`w-full flex items-center gap-3 px-4 py-2 text-sm hover:bg-gray-50 transition-colors cursor-pointer text-left font-medium ${
                              item.action === "block" || item.action === "report"
                                ? "text-red-500 hover:bg-red-50"
                                : "text-gray-700"
                            }`}
                          >
                            <item.icon className="size-4" />
                            <span>{item.label}</span>
                          </button>
                        ))
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="px-5 pb-3">
        <p className="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap">
          {post.content}
        </p>
        <TaggedUsersList post={post} />
        {/* Unified Media Slider */}
        {((post.images && post.images.length > 0) || post.image || post.video) && (
          <PostMediaSlider
            images={post.images && post.images.length > 0 ? post.images : (post.image ? [post.image] : [])}
            video={post.video}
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
      <ImageModal
        isOpen={isImageModalOpen}
        onClose={() => setIsImageModalOpen(false)}
        images={post.images && post.images.length > 0 ? post.images : (post.image ? [post.image] : [])}
        initialIndex={selectedImageIndex}
      />
    </article>
  );
}
