import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import mongoose from "mongoose";
import corsOptions from "./middleware/cors.js";
import { fileURLToPath } from "url";

// Import routes
import projectRoutes from "./routes/projectRoutes.js";
import videoRoutes from "./routes/videoRoutes.js";
import emailRoutes from "./routes/emailRoutes.js";
import testimonialRoutes from "./routes/testimonialRoutes.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();

const app = express();
app.disable("x-powered-by");
const PORT = process.env.PORT || 5000;

// ----------------------
// MongoDB Connection
// ----------------------
const connectDB = async () => {
  try {
    if (process.env.MONGODB_URI) {
      await mongoose.connect(process.env.MONGODB_URI);
      console.log("✅ MongoDB connected successfully");
    } else {
      console.log("⚠️ MONGODB_URI not set - testimonials will use fallback data");
    }
  } catch (error) {
    console.error("❌ MongoDB connection error:", error.message);
  }
};

connectDB();

// ----------------------
// Middleware
// ----------------------

// CORS middleware (handles allowed origins)
app.use(corsOptions);

app.use(express.json({ limit: "50kb" }));

// Serve static assets (from backend/assets)
app.use("/assets", express.static(path.join(__dirname, "assets")));

// ----------------------
// API Routes
// ----------------------
// Portfolio data rarely changes, so let browsers reuse it for a minute
const cacheBriefly = (req, res, next) => {
  if (req.method === "GET") res.set("Cache-Control", "public, max-age=60");
  next();
};

app.use("/api/projects", cacheBriefly, projectRoutes);
app.use("/api/videos", cacheBriefly, videoRoutes);
app.use("/api/email", emailRoutes);
app.use("/api/testimonials", testimonialRoutes);

// ----------------------
// Health Check
// ----------------------
app.get("/health", (req, res) => {
  res.json({ success: true, message: "Backend running" });
});

// ----------------------
// Global Error Handler
// ----------------------
app.use((err, req, res, next) => {
  // A bad request is the sender's mistake. Anything else is ours: the details go to the log only.
  const status = err.status >= 400 && err.status < 500 ? err.status : 500;
  if (status === 500) console.error("❌ Error:", err.stack);
  if (res.headersSent) return next(err);
  res.status(status).json({
    success: false,
    message: status === 500 ? "Internal Server Error" : "The request could not be read",
  });
});

// ----------------------
// 404 Handler
// ----------------------
app.use("*", (req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// ----------------------
// Start Server (only in local dev)
// ----------------------
if (process.env.NODE_ENV !== "production") {
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 Server is running on http://0.0.0.0:${PORT}`);
    console.log(`📍 Health check: http://localhost:${PORT}/api/health`);
    console.log(`🎨 Projects API: http://localhost:${PORT}/api/projects`);
    console.log(`🎬 Videos API: http://localhost:${PORT}/api/videos`);
    console.log(`💬 Testimonials API: http://localhost:${PORT}/api/testimonials`);
  });
}

// ----------------------
// Export app for Vercel
// ----------------------
export default app;
