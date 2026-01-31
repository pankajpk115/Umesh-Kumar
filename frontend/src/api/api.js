// src/api.js
import axios from "axios";

// Backend API base URL from environment variable or default to relative /api
// const API_BASE_URL = import.meta.env.VITE_API_URL || "/api";
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";


// Create Axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor for debugging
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

// Response interceptor for error handling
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
      const res = await api.get("/api/projects");
      return res.data;
    },
    getById: async (id) => {
      const res = await api.get(`/api/projects/${id}`);
      return res.data;
    },
    getByCategory: async (category) => {
      const res = await api.get(`/api/projects/category/${category}`);
      return res.data;
    },
    search: async (query) => {
      const res = await api.get(`/api/projects/search/${query}`);
      return res.data;
    },
  },

  // Videos API
  videos: {
    getAll: async () => {
      const res = await api.get("/api/videos");
      return res.data;
    },
    getById: async (id) => {
      const res = await api.get(`/api/videos/${id}`);
      return res.data;
    },
    search: async (query) => {
      const res = await api.get(`/api/videos/search/${query}`);
      return res.data;
    },
  },

  // Testimonials API
  testimonials: {
    getAll: async () => {
      const res = await api.get("/api/testimonials");
      return res.data;
    },
    getById: async (id) => {
      const res = await api.get(`/api/testimonials/${id}`);
      return res.data;
    },
    create: async (testimonialData) => {
      const res = await api.post("/api/testimonials", testimonialData);
      return res.data;
    },
    update: async (id, testimonialData) => {
      const res = await api.put(`/api/testimonials/${id}`, testimonialData);
      return res.data;
    },
    delete: async (id) => {
      const res = await api.delete(`/api/testimonials/${id}`);
      return res.data;
    },
    seed: async () => {
      const res = await api.post("/api/testimonials/seed");
      return res.data;
    },
  },

  // Email API
  email: {
    send: async (emailData) => {
      const res = await api.post("/api/email/send", emailData);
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