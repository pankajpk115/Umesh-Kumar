// backend/middleware/cors.js
import cors from "cors";

const allowedOrigins = [
  "http://localhost:5173", // local dev
  "http://localhost:5000", // another local dev
  "https://umeshkumar.online", // your own domain
  "https://www.umeshkumar.online",
  "https://umesh-kumar-frontend.onrender.com", // the same site on Render
  "https://umesh-kumar-backend.onrender.com"
];
const corsOptions = cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(Object.assign(new Error("Not allowed by CORS"), { status: 403 }));
    }
  },
  credentials: true,
});

export default corsOptions;
