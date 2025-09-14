
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import corsOptions from './middleware/cors.js'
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
// ✅ Middleware
// ----------------------
app.use(corsOptions);

app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? ['https://your-vercel-app.vercel.app'] // Replace with your actual domain
    : ['http://localhost:5173', 'http://localhost:3000'], // Vite runs on 5173 by default
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ✅ Serve static assets (make sure path is correct)
app.use(
  "/assets",
  express.static(path.join(__dirname, "assets")) // ⬅️ FIXED: should be relative to backend, not frontend/public
);

// ----------------------
// ✅ API Routes
// ----------------------
app.use("/api/projects", projectRoutes);
app.use("/api/videos", videoRoutes);
app.use("/api/email", emailRoutes);

// ✅ Health check
app.get("/api/health", (req, res) => {
  res.json({
    message: "Portfolio API Server is running! 🚀",
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || "development",
  });
});

// ----------------------
// ✅ Global error handler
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
// ✅ 404 handler
// ----------------------
app.use("*", (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`,
  });
});

// ----------------------
// ✅ Start server
// ----------------------
app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
  console.log(`📍 Health check: http://localhost:${PORT}/api/health`);
  console.log(`🎨 Projects API: http://localhost:${PORT}/api/projects`);
  console.log(`🎬 Videos API: http://localhost:${PORT}/api/videos`);
});

export default app;