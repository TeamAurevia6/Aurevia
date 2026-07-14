import { createContext, useContext, useState, useEffect } from "react";
import { adminUserService } from "../services/adminUserService";
import { roleChangeService } from "../services/roleChangeService";
import { toast } from "sonner";

const UserContext = createContext(null);

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error("useUser must be used within a UserProvider");
  }
  return context;
};

export const UserProvider = ({ children }) => {
  const [users, setUsers] = useState([]);
  const [outgoingBatches, setOutgoingBatches] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [selectedDepartment, setSelectedDepartment] = useState(null);
  const [conversionStatus, setConversionStatus] = useState({}); // maps "Batch-Dept" to status e.g. "2022-2026-Computer Science": "completed"
  const [loading, setLoading] = useState(false);

  const fetchUsers = async (params = {}) => {
    const token = localStorage.getItem("admin_token");
    if (!token) {
      return [];
    }

    setLoading(true);
    try {
      const { users: list } = await adminUserService.getUsers(params);
      setUsers(list);
      return list;
    } catch (error) {
      console.error("Failed to fetch users:", error);
      toast.error("Failed to load users from backend.");
      return [];
    } finally {
      setLoading(false);
    }
  };

  // Initialize users on mount
  useEffect(() => {
    fetchUsers();
  }, []);

  // Dynamically scan and calculate outgoing batches
  const getOutgoingBatches = async () => {
    setLoading(true);
    try {
      const result = await roleChangeService.getOutgoingBatches();
      setOutgoingBatches(result);
    } catch (error) {
      console.error("Failed to get outgoing batches:", error);
      toast.error("Failed to load outgoing batches.");
    } finally {
      setLoading(false);
    }
  };

  // Fetch departments and student counts for a batch
  const getDepartmentsForBatch = async (batchName) => {
    setLoading(true);
    try {
      const result = await roleChangeService.getDepartments(null, batchName);
      setDepartments(result);
    } catch (error) {
      console.error("Failed to get departments:", error);
      toast.error("Failed to load departments grid.");
    } finally {
      setLoading(false);
    }
  };

  // Convert a specific department within a batch to Alumni
  const convertDepartment = async (batchName, departmentName) => {
    setLoading(true);
    const statusKey = `${batchName}-${departmentName}`;

    // Set conversion in-progress status
    setConversionStatus((prev) => ({
      ...prev,
      [statusKey]: "converting",
    }));

    try {
      await roleChangeService.convertDepartment(
        null,
        batchName,
        departmentName,
      );

      // Update UI status to completed
      setConversionStatus((prev) => ({
        ...prev,
        [statusKey]: "completed",
      }));

      toast.success(`Converted students into Alumni successfully!`);

      // Refresh batch/department lists
      await getDepartmentsForBatch(batchName);
      await getOutgoingBatches();
      await fetchUsers(); // Refresh active user list
      return true;
    } catch (error) {
      console.error("Failed to convert department roles:", error);
      toast.error(
        error.response?.data?.message ||
          error.message ||
          "Failed to complete role conversion.",
      );

      setConversionStatus((prev) => ({
        ...prev,
        [statusKey]: "failed",
      }));

      return false;
    } finally {
      setLoading(false);
    }
  };

  const value = {
    users,
    outgoingBatches,
    departments,
    selectedDepartment,
    setSelectedDepartment,
    conversionStatus,
    loading,
    fetchUsers,
    getOutgoingBatches,
    getDepartmentsForBatch,
    convertDepartment,
  };

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
};
