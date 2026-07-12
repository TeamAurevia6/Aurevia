import express from "express";
import cors from "cors";
import { errorHandler } from "./middlewares/error.js";

// Route imports
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import postRoutes from "./routes/postRoutes.js";
import commentRoutes from "./routes/commentRoutes.js";
import syncRoutes from "./routes/syncRoutes.js";
import eventRoutes from "./routes/eventRoutes.js";
import helpdeskRoutes from "./routes/helpdeskRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";
import { demoInterceptor } from "./middlewares/demoInterceptor.js";

const app = express();

app.use((req, res, next) => {
	req.allowedOrigins = req.app.get('allowedOrigins');
	next();
});

// Config Middleware
app.use(
	cors({
		origin(origin, callback) {
			const allowedOrigins = app.get('allowedOrigins');

			if (!origin) return callback(null, true);

			if (allowedOrigins.includes(origin)) {
				return callback(null, true);
			}

			callback(new Error('Origin not allowed by CORS'));
		},
		credentials: true,
	}),
);

app.use(express.json({ limit: "150mb" }));
app.use(express.urlencoded({ extended: true, limit: "150mb" }));

app.use(demoInterceptor);

// Health Check API
app.get("/health", (req, res) => {
	res.status(200).json({ status: "ok", service: "Aurevia Unified Backend" });
});

// Routing mount points matching Frontend API calls
app.use("/api/auth", authRoutes);
app.use("/api", userRoutes); // profile, accept-terms, connections, suggestions
app.use("/api/posts", postRoutes);
app.use("/api/comments", commentRoutes);
app.use("/api/connections", syncRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/helpdesk", helpdeskRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/chats", chatRoutes);

// Error Handling Middleware
app.use(errorHandler);

export default app;
