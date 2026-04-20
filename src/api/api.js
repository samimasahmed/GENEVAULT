import axios from "axios";

const API_URL = "http://localhost:5000/api";

// Create axios instance — cookies are sent automatically via withCredentials
const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true, // Send HttpOnly cookies with every request
});

// Auth API
export const authAPI = {
  register: (userData) => api.post("/auth/register", userData),
  login: (credentials) => api.post("/auth/login", credentials),
  logout: () => api.post("/auth/logout"),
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

// Member API — granular CRUD (no more full-family overwrites)
export const memberAPI = {
  add: (familyId, memberData) => api.post(`/members/${familyId}`, memberData),
  update: (familyId, memberId, updates) => api.put(`/members/${familyId}/${memberId}`, updates),
  delete: (familyId, memberId) => api.delete(`/members/${familyId}/${memberId}`),
  addRelationship: (familyId, relData) => api.post(`/members/${familyId}/relationships`, relData),
  removeRelationship: (familyId, relId) => api.delete(`/members/${familyId}/relationships/${relId}`),
};

export default api;
