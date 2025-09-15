import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import corsOptions from "./middleware/cors.js";
import { fileURLToPath } from "url";

// Import routes
import projectRoutes from "./routes/projectRoutes.js";
import videoRoutes from "./routes/videoRoutes.js";
import emailRoutes from "./routes/emailRoutes.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// ----------------------
// Middleware
// ----------------------

// Custom CORS options (from your middleware)
app.use(corsOptions);

// Dynamic CORS setup (local + production)
app.use(
  cors({
    origin:
      process.env.NODE_ENV === "production"
        ? [
            process.env.FRONTEND_URL || ["https://umesh-kumar-frontend.vercel.app/","https://umesh-kumar-frontend-pankajpk115s-projects.vercel.app/","https://umesh-kumar-backend.vercel.app/","https://umesh-kumar-backend-jovoa9kv8-pankajpk115s-projects.vercel.app/"] // ✅ safer: use env variable
          ]
        : ["http://localhost:5173", "http://localhost:5000"],
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static assets (from backend/assets)
app.use("/assets", express.static(path.join(__dirname, "assets")));

// ----------------------
// API Routes
// ----------------------
app.use("/api/projects", projectRoutes);
app.use("/api/videos", videoRoutes);
app.use("/api/email", emailRoutes);

// ----------------------
// Health Check
// ----------------------
app.get("/api/health", (req, res) => {
  res.json({
    message: "Portfolio API Server is running! 🚀",
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || "development",
  });
});

// ----------------------
// Global Error Handler
// ----------------------
app.use((err, req, res, next) => {
  if (process.env.NODE_ENV !== "production") {
    console.error("❌ Error:", err.stack);
  }
  res.status(500).json({
    success: false,
    message: "Internal Server Error",
    error:
      process.env.NODE_ENV === "production"
        ? "Something went wrong!"
        : err.message,
  });
});

// ----------------------
// 404 Handler
// ----------------------
app.use("*", (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`,
  });
});

// ----------------------
// Start Server (only in local dev)
// ----------------------
if (process.env.NODE_ENV !== "production") {
  app.listen(PORT, () => {
    console.log(`🚀 Server is running on http://localhost:${PORT}`);
    console.log(`📍 Health check: http://localhost:${PORT}/api/health`);
    console.log(`🎨 Projects API: http://localhost:${PORT}/api/projects`);
    console.log(`🎬 Videos API: http://localhost:${PORT}/api/videos`);
  });
}

// ----------------------
// Export app for Vercel
// ----------------------
export default app;
