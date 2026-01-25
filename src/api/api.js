import axios from "axios";

const API_URL = "http://localhost:5000/api";

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers["x-auth-token"] = token;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

// Auth API
export const authAPI = {
  register: (userData) => api.post("/auth/register", userData),
  login: (credentials) => api.post("/auth/login", credentials),
  getMe: () => api.get("/auth/me"),
};

// Family API
export const familyAPI = {
  getAll: () => api.get("/families"),
  getById: (id) => api.get(`/families/${id}`),
  create: (familyData) => api.post("/families", familyData),
  update: (id, familyData) => api.put(`/families/${id}`, familyData),
  delete: (id) => api.delete(`/families/${id}`),
};

export default api;
