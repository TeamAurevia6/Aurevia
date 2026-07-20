import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Admin from "../models/Admin.js";
import SystemSetting from "../models/SystemSetting.js";
import Notification from "../models/Notification.js";
import AdminNotification from "../models/AdminNotification.js";
import Activity from "../models/Activity.js";
import Event from "../models/Event.js";
import { blacklistToken } from "../services/tokenService.js";
import { sendRealtimeNotification } from "../socket/notification.socket.js";
import { onlineUsers } from "../socket/presence.socket.js";

export const registerAdmin = async (req, res) => {
  try {
    const { name, email, password, secretKey } = req.body;

    if (!name || !email || !password || !secretKey) {
      return res.status(400).json({ message: "All fields are required" });
    }

    if (password.length < 8) {
      return res
        .status(400)
        .json({ message: "Password must be at least 8 characters" });
    }

    const ADMIN_SECRET = process.env.ADMIN_SECRET_KEY;
    if (secretKey !== ADMIN_SECRET) {
      return res.status(403).json({ message: "Invalid Admin Secret Key" });
    }

    const existingUser = await Admin.findOne({ email });
    if (existingUser) {
      return res
        .status(400)
        .json({ message: "Admin with this email already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const admin = new Admin({
      userId: `admin_${Date.now()}`,
      name,
      email,
      password: hashedPassword,
    });

    await admin.save();

    const token = jwt.sign(
      { userId: admin.userId, role: "admin" },
      process.env.JWT_SECRET,
      { expiresIn: "7d" },
    );

    res.status(201).json({
      success: true,
      token,
      user: {
        id: admin.userId,
        name: admin.name,
        email: admin.email,
        role: "admin",
      },
    });
  } catch (error) {
    console.error("Error in registerAdmin:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};

export const loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required" });
    }

    const admin = await Admin.findOne({ email });
    if (!admin) {
      return res.status(401).json({ message: "Invalid admin credentials" });
    }

    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid admin credentials" });
    }

    const token = jwt.sign(
      { userId: admin.userId, role: "admin" },
      process.env.JWT_SECRET,
      { expiresIn: "7d" },
    );

    res.status(200).json({
      success: true,
      token,
      user: {
        id: admin.userId,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (error) {
    console.error("Error in loginAdmin:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};

// GET /api/admin/stats - Accepted users cumulative growth
export const getStats = async (req, res) => {
  try {
    // Total Accepted Users (Students + Alumni who accepted terms)
    const totalUsers = await User.countDocuments({
      role: { $in: ["student", "alumni"] },
      hasAcceptedTerms: true,
      status: { $ne: "deleted" },
    });

    // Total Imported Students
    const totalStudents = await User.countDocuments({
      role: "student",
      status: { $ne: "deleted" },
    });

    // Total Imported Alumni
    const totalAlumni = await User.countDocuments({
      role: "alumni",
      status: { $ne: "deleted" },
    });

    // Build weekly cumulative growth data for the last 7 days
    const weeklyGrowth = {
      users: [],
      students: [],
      alumni: [],
    };

    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      date.setHours(23, 59, 59, 999);

      const formattedDate = date.toLocaleDateString("en-US", {
        month: "short",
        day: "2-digit",
      });

      // Cumulative accepted users growth (dependent on terms login date)
      const countUsers = await User.countDocuments({
        role: { $in: ["student", "alumni"] },
        hasAcceptedTerms: true,
        status: { $ne: "deleted" },
        firstLoginAt: { $lte: date },
      });

      // Cumulative imported students growth (dependent on import creation date)
      const countStudents = await User.countDocuments({
        role: "student",
        status: { $ne: "deleted" },
        createdAt: { $lte: date },
      });

      // Cumulative imported alumni growth (dependent on import creation date)
      const countAlumni = await User.countDocuments({
        role: "alumni",
        status: { $ne: "deleted" },
        createdAt: { $lte: date },
      });

      weeklyGrowth.users.push({ date: formattedDate, count: countUsers });
      weeklyGrowth.students.push({
        date: formattedDate,
        count: countStudents,
      });
      weeklyGrowth.alumni.push({
        date: formattedDate,
        count: countAlumni,
      });
    }

    res.status(200).json({
      success: true,
      totalUsers,
      totalStudents,
      totalAlumni,
      weeklyGrowth,
    });
  } catch (error) {
    console.error("Error in getStats:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};

// GET /api/admin/active-users - Active users paginated table
export const getActiveUsers = async (req, res) => {
  try {
    const { search, role, batch, page = 1, limit = 10 } = req.query;

    const filter = {};

    if (search) {
      const searchRegex = { $regex: search, $options: "i" };
      filter.$or = [
        { name: searchRegex },
        { email: searchRegex },
        { department: searchRegex },
        { batch: searchRegex },
      ];
    }

    if (role) {
      filter.role = role.toLowerCase();
    } else {
      filter.role = { $in: ["student", "alumni"] };
    }

    if (batch) {
      filter.batch = batch;
    }

    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 10;
    const skip = (pageNum - 1) * limitNum;

    const usersList = await User.find(filter)
      .sort({ name: 1 })
      .collation({ locale: "en", strength: 2 })
      .skip(skip)
      .limit(limitNum);

    const totalCount = await User.countDocuments(filter);
    const hasMore = skip + usersList.length < totalCount;

    // Map online status using local socket connections
    const onlineUsers = req.app.get("onlineUsers");

    const mappedUsers = usersList.map((u) => {
      const isOnline = onlineUsers && onlineUsers.has(u.userId.toString());
      return {
        id: u.userId,
        userId: u.userId,
        uniqueId: u.uniqueId,
        name: u.name,
        email: u.email,
        avatar: u.profileImage,
        role: u.role,
        batch: u.batch,
        department: u.department,
        hasAcceptedTerms: u.hasAcceptedTerms,
        firstLoginAt: u.firstLoginAt,
        status: u.status,
        warningCount: u.warningCount,
        suspendedUntil: u.suspendedUntil,
        blockedUntil: u.blockedUntil,
        isOnline,
      };
    });

    res.status(200).json({
      success: true,
      users: mappedUsers,
      total: totalCount,
      page: pageNum,
      hasMore,
    });
  } catch (error) {
    console.error("Error in getActiveUsers:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};

// PATCH /api/admin/users/:userId/warning - Warn user
export const issueWarning = async (req, res) => {
  try {
    const { userId } = req.params;
    const user = await User.findOne({ userId });
    if (!user) return res.status(404).json({ message: "User not found" });

    user.warningCount = (user.warningCount || 0) + 1;

    // Auto suspend if warning count reaches multiples of 3
    if (user.warningCount % 3 === 0) {
      user.status = "suspended";
      user.suspendedUntil = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days auto suspension
    } else {
      user.status = "warning";
    }

    await user.save();

    // Send warning notification
    const notif = await Notification.create({
      userId,
      senderId: "admin",
      type: "warning",
      title: "Official Warning Issued",
      message: `An administrator has issued an official warning. Warning count: ${user.warningCount}.`,
    });

    const io = req.app.get("socketio");
    if (io) {
      // Real-time notify the user
      const onlineUsers = req.app.get("onlineUsers");
      const sockets = onlineUsers?.get(userId);
      if (sockets) {
        sockets.forEach((sid) => io.to(sid).emit("notification", notif));
      }
    }

    res.status(200).json({
      success: true,
      warningCount: user.warningCount,
      status: user.status,
    });
  } catch (error) {
    console.error("Error issuing warning:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};

// PATCH /api/admin/users/:userId/suspend - Suspend user
export const suspendUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const { days } = req.body;
    if (!days)
      return res
        .status(400)
        .json({ message: "Suspension duration in days is required" });

    const user = await User.findOne({ userId });
    if (!user) return res.status(404).json({ message: "User not found" });

    const suspensionDate = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
    user.status = "suspended";
    user.suspendedUntil = suspensionDate;
    await user.save();

    // Notify user
    const notif = await Notification.create({
      userId,
      senderId: "admin",
      type: "suspend",
      title: "Account Suspended",
      message: `Your account has been suspended until ${suspensionDate.toLocaleDateString()}. You are now in Spectator Mode.`,
    });

    // Send real-time updates
    const io = req.app.get("socketio");
    if (io) {
      await sendRealtimeNotification(io, userId, notif);
      const userSockets = onlineUsers.get(userId.toString());
      if (userSockets) {
        userSockets.forEach((socketId) => {
          io.to(socketId).emit("user_suspended", {
            suspendedUntil: suspensionDate,
          });
        });
      }
    }

    res.status(200).json({ success: true });
  } catch (error) {
    console.error("Error suspending user:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};

// PATCH /api/admin/users/:userId/block - Block user
export const blockUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const { days } = req.body;
    if (!days)
      return res
        .status(400)
        .json({ message: "Block duration in days is required" });

    const user = await User.findOne({ userId });
    if (!user) return res.status(404).json({ message: "User not found" });

    const blockDate = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
    user.status = "blocked";
    user.blockedUntil = blockDate;
    await user.save();

    // Notify user
    await Notification.create({
      userId,
      senderId: "admin",
      type: "block",
      title: "Account Blocked",
      message: `Your account has been temporarily blocked from logging in until ${blockDate.toLocaleDateString()}.`,
    });

    // Send real-time updates / forced logout
    const io = req.app.get("socketio");
    if (io) {
      const userSockets = onlineUsers.get(userId.toString());
      if (userSockets) {
        userSockets.forEach((socketId) => {
          io.to(socketId).emit("user_blocked", {
            blockedUntil: blockDate,
            reason: `Your account has been temporarily blocked from Aurevia until ${blockDate.toLocaleDateString()}.`,
          });
        });
      }
    }

    res.status(200).json({ success: true });
  } catch (error) {
    console.error("Error blocking user:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};

// PATCH /api/admin/users/:userId/ban - Ban user
export const banUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const user = await User.findOne({ userId });
    if (!user) return res.status(404).json({ message: "User not found" });

    user.status = "banned";
    await user.save();

    // Send real-time updates / forced logout
    const io = req.app.get("socketio");
    if (io) {
      const userSockets = onlineUsers.get(userId.toString());
      if (userSockets) {
        userSockets.forEach((socketId) => {
          io.to(socketId).emit("user_blocked", {
            reason: "Your account has been permanently banned from Aurevia.",
          });
        });
      }
    }

    res.status(200).json({ success: true });
  } catch (error) {
    console.error("Error banning user:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};

// PATCH /api/admin/users/:userId/unban - Unban user
export const unbanUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const user = await User.findOne({ userId });
    if (!user) return res.status(404).json({ message: "User not found" });

    user.status = "active";
    user.suspendedUntil = null;
    user.blockedUntil = null;
    user.warningCount = 0;
    await user.save();

    // Send real-time updates
    const io = req.app.get("socketio");
    if (io) {
      const userSockets = onlineUsers.get(userId.toString());
      if (userSockets) {
        userSockets.forEach((socketId) => {
          io.to(socketId).emit("user_unsuspended");
        });
      }
    }

    res.status(200).json({ success: true });
  } catch (error) {
    console.error("Error unbanning user:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};

// DELETE /api/admin/users/:userId - Soft delete user
export const deleteUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const user = await User.findOne({ userId });
    if (!user) return res.status(404).json({ message: "User not found" });

    user.status = "deleted";
    await user.save();

    // Send real-time updates / forced logout
    const io = req.app.get("socketio");
    if (io) {
      const userSockets = onlineUsers.get(userId.toString());
      if (userSockets) {
        userSockets.forEach((socketId) => {
          io.to(socketId).emit("user_blocked", {
            reason: "Your account has been deleted by the Administrator.",
          });
        });
      }
    }

    res.status(200).json({
      success: true,
      message: "Account soft-deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting user:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};

// GET /api/admin/users/outgoing-batches
export const getOutgoingBatches = async (req, res) => {
  try {
    const currentYear = new Date().getFullYear();
    const students = await User.find({
      role: "student",
      status: { $nin: ["deleted", "banned"] },
    }).lean();

    const batchesMap = {};

    students.forEach((student) => {
      const batch = student.batch;
      if (!batch) return;

      const match = batch.match(/^(\d{4})-(\d{4})$/);
      if (!match) return;

      const startYear = parseInt(match[1]);
      const endYear = parseInt(match[2]);

      if (endYear === currentYear) {
        const duration = endYear - startYear;
        if (duration === 2 || duration === 3 || duration === 4) {
          if (!batchesMap[batch]) {
            batchesMap[batch] = {
              batchName: batch,
              courseDuration: `${duration} Year Course`,
              studentsCount: 0,
              departments: new Set(),
            };
          }
          batchesMap[batch].studentsCount++;
          if (student.department) {
            batchesMap[batch].departments.add(student.department);
          }
        }
      }
    });

    const list = Object.values(batchesMap).map((b) => ({
      batchName: b.batchName,
      courseDuration: b.courseDuration,
      studentCount: b.studentsCount,
      departmentCount: b.departments.size || 1,
    }));

    res.status(200).json(list);
  } catch (error) {
    console.error("Error getting outgoing batches:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};

// GET /api/admin/users/outgoing-batches/:batch/departments
export const getDepartmentsInBatch = async (req, res) => {
  try {
    const { batch } = req.params;
    const students = await User.find({
      role: "student",
      batch,
      status: { $nin: ["deleted", "banned"] },
    }).lean();

    const deptsMap = {};

    students.forEach((student) => {
      const dept = student.department || "General";
      if (!deptsMap[dept]) {
        deptsMap[dept] = {
          departmentName: dept,
          studentCount: 0,
        };
      }
      deptsMap[dept].studentCount++;
    });

    res.status(200).json(Object.values(deptsMap));
  } catch (error) {
    console.error("Error getting departments in batch:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};

// PATCH /api/admin/users/convert-role - Convert student to alumni
export const convertDepartmentRole = async (req, res) => {
  try {
    const { batch, department } = req.body;
    if (!batch || !department) {
      return res
        .status(400)
        .json({ message: "Batch and department are required" });
    }

    // Perform bulk update Student -> Alumni
    const filter = {
      role: "student",
      batch,
      department,
      status: { $nin: ["deleted", "banned"] },
    };

    const result = await User.updateMany(filter, {
      $set: { role: "alumni" },
    });

    // Log conversion history
    await Activity.create({
      userId: req.userId,
      action: "role_conversion",
      details: {
        batch,
        department,
        count: result.modifiedCount,
      },
    });

    res.status(200).json({
      success: true,
      message: `Successfully converted ${result.modifiedCount} students to alumni.`,
    });
  } catch (error) {
    console.error("Error converting department roles:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};

// POST /api/admin/users/upload - CSV/JSON upload validation & bulk insert
export const uploadUsers = async (req, res) => {
  try {
    let usersData = [];

    // If raw JSON array is passed in the body
    if (Array.isArray(req.body)) {
      usersData = req.body;
    } else if (req.body.users && Array.isArray(req.body.users)) {
      usersData = req.body.users;
    } else {
      return res.status(400).json({ message: "No valid user array provided." });
    }

    const errors = [];
    const validUsers = [];

    const allEmails = new Set();
    const allUniqueIds = new Set();

    // Fetch existing users from DB to validate against duplicates
    const existingUsers = await User.find({}, { email: 1, uniqueId: 1 }).lean();
    existingUsers.forEach((u) => {
      if (u.email) allEmails.add(u.email.toLowerCase());
      if (u.uniqueId) allUniqueIds.add(u.uniqueId.toLowerCase());
    });

    const formatNumeric = (val) => {
      if (val === undefined || val === null) return "";
      let str = String(val).trim();
      // If it's a pure number and has 7 digits (truncated leading zero), pad to 8
      if (/^\d{7}$/.test(str)) {
        return "0" + str;
      }
      return str;
    };

    for (let i = 0; i < usersData.length; i++) {
      const u = usersData[i];
      const rowNum = i + 1;

      // Required fields checks with leading zero padding
      const uniqueId = formatNumeric(u.UniqueId || u.uniqueId);
      const name = String(u.Name || u.name || "").trim();
      const role = String(u.Role || u.role || "")
        .trim()
        .toLowerCase();
      const department = String(u.Department || u.department || "").trim();
      const email = String(u.Email || u.email || "").trim();
      const password = formatNumeric(u.Password || u.password || "password123");
      const batch = String(u.Batch || u.batch || "").trim();

      if (!uniqueId || !name || !role || !department || !email) {
        errors.push(`Row ${rowNum}: Missing required fields.`);
        continue;
      }

      // Validate role
      if (role !== "student" && role !== "alumni") {
        errors.push(
          `Row ${rowNum}: Invalid role "${role}". Must be student or alumni.`,
        );
        continue;
      }

      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        errors.push(`Row ${rowNum}: Invalid email format "${email}".`);
        continue;
      }

      // Validate duplicates
      if (allEmails.has(email.toLowerCase())) {
        errors.push(`Row ${rowNum}: Duplicate email "${email}".`);
        continue;
      }

      if (allUniqueIds.has(uniqueId.toLowerCase())) {
        errors.push(`Row ${rowNum}: Duplicate uniqueId "${uniqueId}".`);
        continue;
      }

      allEmails.add(email.toLowerCase());
      allUniqueIds.add(uniqueId.toLowerCase());

      // Encrypt password
      const hashedPassword = await bcrypt.hash(password, 10);

      validUsers.push({
        userId: `u_${Date.now()}_${i}_${Math.floor(Math.random() * 1000)}`,
        uniqueId,
        name,
        role,
        department,
        email,
        password: hashedPassword,
        batch: batch || "",
        status: "active",
      });
    }

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Validation failed with errors.",
        errors,
      });
    }

    if (validUsers.length === 0) {
      return res.status(400).json({ message: "No valid users to insert." });
    }

    // Bulk Insert
    const result = await User.insertMany(validUsers);

    res.status(201).json({
      success: true,
      message: `Successfully imported ${result.length} users.`,
      insertedCount: result.length,
    });
  } catch (error) {
    console.error("Error uploading users:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};

// GET /api/admin/settings
export const getAdminSettings = async (req, res) => {
  try {
    const mSetting = await SystemSetting.findOne({
      key: "maintenanceMode",
    });
    res.status(200).json({
      maintenanceMode: mSetting ? mSetting.value === true : false,
    });
  } catch (error) {
    console.error("Error getting settings:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};

// PATCH /api/admin/settings/password
export const changeAdminPassword = async (req, res) => {
  try {
    const user = req.user;
    const { newPassword } = req.body;

    if (!newPassword || newPassword.length < 8) {
      return res.status(400).json({
        message: "New password must be at least 8 characters",
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    await user.save();

    // Add tokens blacklist logic for admin if required
    res.status(200).json({
      success: true,
      message: "Password updated successfully",
    });
  } catch (error) {
    console.error("Error changing admin password:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};

// PATCH /api/admin/settings/maintenance
export const setMaintenanceMode = async (req, res) => {
  try {
    const { enabled } = req.body;

    if (enabled === undefined) {
      return res.status(400).json({ message: "enabled value is required" });
    }

    await SystemSetting.findOneAndUpdate(
      { key: "maintenanceMode" },
      { key: "maintenanceMode", value: enabled === true },
      { upsert: true, new: true },
    );

    // If maintenance mode enabled, kick out non-admin sockets
    const io = req.app.get("socketio");
    if (io) {
      io.emit("maintenance_updated", { enabled });
    }

    res.status(200).json({ success: true, maintenanceMode: enabled });
  } catch (error) {
    console.error("Error setting maintenance mode:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};

// GET /api/admin/events - Get all events
export const getAdminEvents = async (req, res) => {
  try {
    const list = await Event.find().sort({ createdAt: -1 }).lean();
    res.status(200).json(list.map((e) => ({ ...e, id: e._id })));
  } catch (error) {
    console.error("Error in getAdminEvents:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};

// GET /api/admin/events/pending - Get pending events only
export const getAdminPendingEvents = async (req, res) => {
  try {
    const list = await Event.find({ status: "pending" })
      .sort({ createdAt: -1 })
      .lean();
    res.status(200).json(list.map((e) => ({ ...e, id: e._id })));
  } catch (error) {
    console.error("Error in getAdminPendingEvents:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};

// PATCH /api/admin/events/:id/approve - Approve event request
export const approveEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const event = await Event.findById(id);
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    event.status = "approved";
    event.isPosted = false; // Let creator post manually
    await event.save();

    // Notify Creator
    const notif = await Notification.create({
      userId: event.creatorId,
      senderId: "admin",
      type: "eventApproved",
      title: "Event Approved",
      message: `Your webinar event "${event.title}" has been approved.`,
      relatedId: event._id.toString(),
    });

    const io = req.app.get("socketio");
    sendRealtimeNotification(io, event.creatorId, notif);

    res.status(200).json({ success: true, event });
  } catch (error) {
    console.error("Error approving event:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};

// PATCH /api/admin/events/:id/reject - Reject event request
export const rejectEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    const event = await Event.findById(id);
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    event.status = "rejected";
    event.rejectionReason = reason || "Does not meet community guidelines.";
    event.isPosted = false;
    await event.save();

    // Notify Creator
    const notif = await Notification.create({
      userId: event.creatorId,
      senderId: "admin",
      type: "eventRejected",
      title: "Event Rejected",
      message: `Your webinar event "${event.title}" was not approved.`,
      rejectionReason: reason,
      relatedId: event._id.toString(),
    });

    const io = req.app.get("socketio");
    sendRealtimeNotification(io, event.creatorId, notif);

    res.status(200).json({ success: true, event });
  } catch (error) {
    console.error("Error rejecting event:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};

// GET /api/admin/notifications
export const getAdminNotifications = async (req, res) => {
  try {
    const list = await AdminNotification.find().sort({ createdAt: -1 }).lean();
    res.status(200).json(list.map((n) => ({ ...n, id: n._id })));
  } catch (error) {
    console.error("Error in getAdminNotifications:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};

// PATCH /api/admin/notifications/:id/read
export const markAdminNotificationRead = async (req, res) => {
  try {
    const { id } = req.params;
    const notif = await AdminNotification.findByIdAndUpdate(
      id,
      { $set: { isRead: true } },
      { new: true },
    );
    if (!notif) {
      return res.status(404).json({ message: "Admin notification not found" });
    }
    res.status(200).json({ success: true, notification: notif });
  } catch (error) {
    console.error("Error in markAdminNotificationRead:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};

// PATCH /api/admin/notifications/read-all
export const markAllAdminNotificationsRead = async (req, res) => {
  try {
    await AdminNotification.updateMany({}, { $set: { isRead: true } });
    res.status(200).json({ success: true });
  } catch (error) {
    console.error("Error in markAllAdminNotificationsRead:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};

// DELETE /api/admin/notifications/clear-all
export const clearAllAdminNotifications = async (req, res) => {
  try {
    await AdminNotification.deleteMany({});
    res.status(200).json({ success: true });
  } catch (error) {
    console.error("Error in clearAllAdminNotifications:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};

// PATCH /api/admin/notifications/:id/action-taken
export const markAdminActionTaken = async (req, res) => {
  try {
    const { id } = req.params;
    const notif = await AdminNotification.findByIdAndUpdate(
      id,
      { $set: { actionTaken: true, isRead: true } },
      { new: true },
    );
    if (!notif) {
      return res.status(404).json({ message: "Admin notification not found" });
    }
    res.status(200).json({ success: true, notification: notif });
  } catch (error) {
    console.error("Error in markAdminActionTaken:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};
