// backend/middleware/cors.js
import cors from "cors";

const allowedOrigins =
  process.env.NODE_ENV === "production"
    ? process.env.FRONTEND_URL?.split(",") || [
        "https://umesh-kumar-frontend.onrender.com"
      ]
    : ["http://localhost:5173", "http://localhost:5000"];

const corsOptions = cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true,
});

export default corsOptions;
