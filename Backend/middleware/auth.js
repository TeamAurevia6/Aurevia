const jwt = require("jsonwebtoken");

/**
 * Auth Middleware
 * Extracts user from JWT Bearer token in Authorization header.
 * For mock tokens (prefixed with "mock-jwt-"), extracts user info from the token string itself.
 * Sets req.userId for downstream handlers.
 */
const auth = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "No token provided" });
    }

    const token = authHeader.split(" ")[1];

    // Support for mock tokens from the frontend demo auth system
    // Mock tokens look like: "mock-jwt-student-2" or "mock-jwt-alumni-1"
    if (token.startsWith("mock-jwt-")) {
      const parts = token.split("-");
      // Extract the last part as user ID
      const userId = parts[parts.length - 1];
      req.userId = userId;
      return next();
    }

    // Real JWT verification
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.userId || decoded.id;
    next();
  } catch (error) {
    console.error("Auth middleware error:", error.message);
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};

module.exports = auth;
