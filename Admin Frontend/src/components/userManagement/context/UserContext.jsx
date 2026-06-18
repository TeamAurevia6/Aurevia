import { createContext, useContext, useState, useEffect } from "react";
import { userUploadService } from "../services/userUploadService";

const UserContext = createContext(null);

export const useUserUpload = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error("useUserUpload must be used within a UserUploadProvider");
  }
  return context;
};

export const UserUploadProvider = ({ children }) => {
  const [uploadedUsers, setUploadedUsers] = useState([]);
  const [syncProgress, setSyncProgress] = useState(0);
  const [isSyncing, setIsSyncing] = useState(false);

  // Load previously uploaded sync users if any
  useEffect(() => {
    const stored = localStorage.getItem("aurevia_admin_users");
    if (stored) {
      try {
        const users = JSON.parse(stored);
        // Filter mock database records to only get the dynamically added ones if desired,
        // or just load the complete list.
        setUploadedUsers(users);
      } catch (e) {
        console.error("Failed to load local storage users in context:", e);
      }
    }
  }, []);

  /**
   * Simulate upload/sync to backend (or update local state and cookie)
   */
  const uploadAndSync = async (validatedRows) => {
    if (!validatedRows || validatedRows.length === 0) return;

    setIsSyncing(true);
    setSyncProgress(0);

    // Smooth 0 -> 100% progress animation simulation
    const totalSteps = 20;
    const delayPerStep = 60; // 1.2s total upload simulation

    for (let i = 1; i <= totalSteps; i++) {
      await new Promise((resolve) => setTimeout(resolve, delayPerStep));
      setSyncProgress(Math.floor((i / totalSteps) * 100));
    }

    // Save users to localStorage and cookies via the service layer
    userUploadService.saveUsers(validatedRows);

    // Update local context state
    setUploadedUsers((prev) => {
      const next = [...prev];
      validatedRows.forEach((row) => {
        if (!next.some((u) => u.id.toString() === row.id.toString())) {
          next.push(row);
        }
      });
      return next;
    });

    setIsSyncing(false);
  };

  const value = {
    uploadedUsers,
    isSyncing,
    syncProgress,
    uploadAndSync,
  };

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
};
