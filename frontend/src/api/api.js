// // src/api.js
// const API_URL = "http://localhost:5000/api";

// /**
//  * Fetch all projects from the backend
//  */
// export const getProjects = async () => {
//   try {
//     const res = await fetch(`${API_URL}/projects`);
//     if (!res.ok) {
//       throw new Error(`HTTP error! status: ${res.status}`);
//     }
//     return await res.json();
//   } catch (err) {
//     console.error("Error fetching projects:", err);
//     return [];
//   }
// };

// /**
//  * Fetch projects filtered by category
//  * @param {string} category - category name to filter projects
//  */
// export const getProjectsByCategory = async (category) => {
//   try {
//     const res = await fetch(`${API_URL}/projects/${category}`);
//     if (!res.ok) {
//       throw new Error(`HTTP error! status: ${res.status}`);
//     }
//     return await res.json();
//   } catch (err) {
//     console.error(`Error fetching projects for category "${category}":`, err);
//     return [];
//   }
// };


// src/api.js
import axios from "axios";

// Backend API base URL (from .env or fallback to localhost)
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor (debugging)
api.interceptors.request.use(
  (config) => {
    console.log(`🚀 API Request: ${config.method?.toUpperCase()} ${config.url}`, config.params || config.data || "");
    return config;
  },
  (error) => {
    console.error("❌ Request Error:", error);
    return Promise.reject(error);
  }
);

// Response interceptor (error handling)
api.interceptors.response.use(
  (response) => {
    console.log(`✅ API Response: ${response.config.url} - Status: ${response.status}`);
    return response;
  },
  (error) => {
    const message = error.response?.data?.message || error.message || "Network Error";
    console.error("❌ API Error:", message);
    return Promise.reject(error);
  }
);

// API service functions
export const apiService = {
  // Projects API
  projects: {
    getAll: async () => {
      const res = await api.get("/projects");
      return res.data;
    },
    getById: async (id) => {
      const res = await api.get(`/projects/${id}`);
      return res.data;
    },
    getByCategory: async (category) => {
      const res = await api.get(`/projects/category/${category}`);
      return res.data;
    },
    search: async (query) => {
      const res = await api.get(`/projects/search/${query}`);
      return res.data;
    },
  },

  // Videos API
  videos: {
    getAll: async () => {
      const res = await api.get("/videos");
      return res.data;
    },
    getById: async (id) => {
      const res = await api.get(`/videos/${id}`);
      return res.data;
    },
    search: async (query) => {
      const res = await api.get(`/videos/search/${query}`);
      return res.data;
    },
  },

  // Email API
  email: {
    send: async (emailData) => {
      const res = await api.post("/email/send", emailData);
      return res.data;
    },
  },

  // Health check
  health: async () => {
    const res = await api.get("/health");
    return res.data;
  },
};

export default api;
