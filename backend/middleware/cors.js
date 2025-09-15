// import cors from "cors";

// const allowedOrigins = [
//   "http://localhost:3000",
//   "http://localhost:5173",
//   "https://your-frontend-domain.com"
// ];

// const corsOptions = {
//   origin: (origin, callback) => {
//     if (!origin) return callback(null, true);
//     if (allowedOrigins.includes(origin)) {
//       callback(null, true);
//     } else {
//       callback(null, false); // safer than throwing error
//     }
//   },
//   methods: ["GET", "POST", "PUT", "DELETE"],
//   allowedHeaders: ["Content-Type", "Authorization"],
//   credentials: true
// };

// export default cors(corsOptions);




import cors from "cors";

const allowedOrigins = [
  "http://localhost:5000",
  "http://localhost:5173",
  "https://umesh-kumar-frontend.vercel.app/",
  "https://umesh-kumar-frontend-pankajpk115s-projects.vercel.app/",
  "https://umesh-kumar-backend.vercel.app/",
  "https://umesh-kumar-backend-jovoa9kv8-pankajpk115s-projects.vercel.app/"
];

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin) return callback(null, true); // allow Postman or server-side requests
    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("CORS policy: This origin is not allowed")); // clearer error
    }
  },
  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true
};

export default cors(corsOptions);