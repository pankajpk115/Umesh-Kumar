// import express from 'express';
// import nodemailer from 'nodemailer';
// import cors from 'cors';
// import dotenv from 'dotenv';
// import fs from 'fs';
// import path from 'path';

// dotenv.config();

// const app = express();
// app.use(cors());
// app.use(express.json());

// // Load projects.json dynamically
// const projectsPath = path.join(process.cwd(), 'backend', 'data', 'projects.json');

// const getProjects = () => {
//   try {
//     const data = fs.readFileSync(projectsPath, 'utf-8');
//     return JSON.parse(data);
//   } catch (err) {
//     console.error('Error reading projects.json:', err);
//     return [];
//   }
// };

// // Send Email API
// app.post('/api/send-email', async (req, res) => {
//   const { name, email, subject, message } = req.body;

//   try {
//     const transporter = nodemailer.createTransport({
//       service: 'gmail',
//       auth: {
//         user: process.env.EMAIL_USER,
//         pass: process.env.EMAIL_PASS
//       }
//     });

//     await transporter.sendMail({
//       from: `"${name}" <${email}>`,
//       to: process.env.EMAIL_USER,
//       subject,
//       text: message,
//       html: `<p><strong>From:</strong> ${name} (${email})</p><p><strong>Message:</strong><br>${message}</p>`
//     });

//     res.status(200).json({ success: true });
//   } catch (err) {
//     console.error(err.message);
//     res.status(500).json({ success: false, error: err.message });
//   }
// });

// // ✅ Get all projects
// app.get("/api/projects", (req, res) => {
//   const projects = getProjects();
//   res.json(projects);
// });

// // ✅ Get projects by category
// app.get("/api/projects/:category", (req, res) => {
//   const { category } = req.params;
//   const projects = getProjects();
//   const filtered = projects.filter(
//     (p) => p.category.toLowerCase() === category.toLowerCase()
//   );
//   res.json(filtered);
// });

// const PORT = process.env.PORT || 5000;
// app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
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

app.use(
  cors({
    origin:
      process.env.NODE_ENV === "production"
        ? process.env.FRONTEND_URL
        : ["http://localhost:5173", "http://localhost:3000"], // allow dev ports
    credentials: true,
  })
);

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
