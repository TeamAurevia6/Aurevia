import { createContext, useContext, useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { adminUserService } from "../services/adminUserService";
import { useAdminNotifications } from "./AdminNotificationContext";
import { toast } from "sonner";

const ModerationContext = createContext(null);

export const useModeration = () => {
  const context = useContext(ModerationContext);
  if (!context) {
    throw new Error("useModeration must be used within a ModerationProvider");
  }
  return context;
};

export const ModerationProvider = ({ children }) => {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [moderationAction, setModerationAction] = useState(""); // "warning", "suspend", "block", "ban", "delete"
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRole, setSelectedRole] = useState("all");
  const [selectedBatch, setSelectedBatch] = useState("all");
  const [loading, setLoading] = useState(false);

  // Pagination & debounced search states
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  // Retrieve notificationId from location search parameters
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const notificationId = queryParams.get("notificationId");
  const { markActionTaken } = useAdminNotifications();

  // Modals open states
  const [isSuspendOpen, setIsSuspendOpen] = useState(false);
  const [isBlockOpen, setIsBlockOpen] = useState(false);
  const [isBanOpen, setIsBanOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isWarningOpen, setIsWarningOpen] = useState(false);

  // Debounce search query
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 350);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  // Reset page to 1 on filter changes
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, selectedRole, selectedBatch]);

  // Fetch users list based on current page and filters
  useEffect(() => {
    const fetchUsersList = async () => {
      setLoading(true);
      try {
        const params = {
          page: 1,
          limit: page * 10 + 3,
        };
        if (debouncedSearch.trim()) {
          params.search = debouncedSearch;
        }
        if (selectedRole !== "all") {
          params.role = selectedRole;
        }
        if (selectedBatch !== "all") {
          params.batch = selectedBatch;
        }
        const res = await adminUserService.getUsers(params);
        setUsers(res.users);
        setHasMore(res.hasMore);
      } catch (error) {
        console.error("Failed to load users:", error);
        toast.error("Failed to load users list.");
      } finally {
        setLoading(false);
      }
    };

    fetchUsersList();
  }, [debouncedSearch, selectedRole, selectedBatch, page, refreshKey]);

  const fetchUsers = () => {
    setRefreshKey((prev) => prev + 1);
  };

  // Reload users when cookie updates cross-tab
  useEffect(() => {
    const handleModChange = () => {
      fetchUsers();
    };
    window.addEventListener("aurevia_moderation_change", handleModChange);
    return () => {
      window.removeEventListener("aurevia_moderation_change", handleModChange);
    };
  }, []);

  // Sync filteredUsers with backend-filtered users list
  useEffect(() => {
    setFilteredUsers(users);
  }, [users]);

  const handleShowMore = () => {
    if (loading || !hasMore) return;
    setPage((prev) => prev + 1);
  };

  const handleWarning = async (userId) => {
    try {
      await adminUserService.issueWarning(userId);
      toast.success("Warning issued successfully");
      setIsWarningOpen(false);
      fetchUsers();
      if (notificationId) {
        await markActionTaken(notificationId);
      }
    } catch (error) {
      toast.error("Failed to issue warning");
    }
  };

  const handleSuspend = async (userId, days) => {
    try {
      await adminUserService.suspendUser(userId, days);
      toast.success(`User suspended successfully for ${days} days`);
      setIsSuspendOpen(false);
      fetchUsers();
      if (notificationId) {
        await markActionTaken(notificationId);
      }
    } catch (error) {
      toast.error("Failed to suspend user");
    }
  };

  const handleBlock = async (userId, days) => {
    try {
      await adminUserService.blockUser(userId, days);
      toast.success(`User blocked successfully for ${days} days`);
      setIsBlockOpen(false);
      fetchUsers();
      if (notificationId) {
        await markActionTaken(notificationId);
      }
    } catch (error) {
      toast.error("Failed to block user");
    }
  };

  const handleBan = async (userId) => {
    try {
      await adminUserService.banUser(userId);
      toast.success("User permanently banned");
      setIsBanOpen(false);
      fetchUsers();
      if (notificationId) {
        await markActionTaken(notificationId);
      }
    } catch (error) {
      toast.error("Failed to ban user");
    }
  };

  const handleUnban = async (userId) => {
    try {
      await adminUserService.unbanUser(userId);
      toast.success("User unbanned successfully");
      setIsBanOpen(false);
      fetchUsers();
    } catch (error) {
      toast.error("Failed to unban user");
    }
  };

  const handleDelete = async (userId) => {
    try {
      await adminUserService.deleteUser(userId);
      toast.success("Account deleted permanently");
      setIsDeleteOpen(false);
      fetchUsers();
      if (notificationId) {
        await markActionTaken(notificationId);
      }
    } catch (error) {
      toast.error("Failed to delete account");
    }
  };

  const value = {
    users,
    filteredUsers,
    selectedUser,
    setSelectedUser,
    moderationAction,
    setModerationAction,
    searchQuery,
    setSearchQuery,
    selectedRole,
    setSelectedRole,
    selectedBatch,
    setSelectedBatch,
    loading,
    fetchUsers,
    hasMore,
    handleShowMore,
    page,

    isSuspendOpen,
    setIsSuspendOpen,
    isBlockOpen,
    setIsBlockOpen,
    isBanOpen,
    setIsBanOpen,
    isDeleteOpen,
    setIsDeleteOpen,
    isWarningOpen,
    setIsWarningOpen,

    handleWarning,
    handleSuspend,
    handleBlock,
    handleBan,
    handleUnban,
    handleDelete,
  };

  return (
    <ModerationContext.Provider value={value}>
      {children}
    </ModerationContext.Provider>
  );
};
