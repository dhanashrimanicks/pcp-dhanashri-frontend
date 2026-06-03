import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000",
});

// Attach JWT token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ─── Auth ──────────────────────────────────────────────────────────────────────
export const registerUser = (data) => API.post("/auth/register", data);
export const loginUser = (data) => API.post("/auth/login", data);
export const getMe = () => API.get("/auth/me");

// ─── Sync ──────────────────────────────────────────────────────────────────────
export const syncData = () => API.post("/sync");

// ─── Health ───────────────────────────────────────────────────────────────────
export const getHealth = () => API.get("/health");

// ─── Students ─────────────────────────────────────────────────────────────────
export const getStudents = (params) => API.get("/students", { params });
export const getStudentById = (id) => API.get(`/students/${id}`);

// ─── Companies ────────────────────────────────────────────────────────────────
export const getCompanies = (params) => API.get("/companies", { params });
export const getCompanyById = (id) => API.get(`/companies/${id}`);
export const createCompany = (data) => API.post("/companies", data);
export const updateCompany = (id, data) => API.patch(`/companies/${id}`, data);
export const deleteCompany = (id) => API.delete(`/companies/${id}`);

// ─── Drives ───────────────────────────────────────────────────────────────────
export const getDrives = (params) => API.get("/drives", { params });
export const getDriveById = (id) => API.get(`/drives/${id}`);
export const createDrive = (data) => API.post("/drives", data);
export const updateDrive = (id, data) => API.patch(`/drives/${id}`, data);
export const deleteDrive = (id) => API.delete(`/drives/${id}`);

// ─── Applications ─────────────────────────────────────────────────────────────
export const getApplications = (params) => API.get("/applications", { params });
export const getApplicationById = (id) => API.get(`/applications/${id}`);
export const createApplication = (data) => API.post("/applications", data);
export const updateApplication = (id, data) => API.patch(`/applications/${id}`, data);
export const deleteApplication = (id) => API.delete(`/applications/${id}`);

// ─── Interviews ───────────────────────────────────────────────────────────────
export const getInterviews = () => API.get("/interviews");
export const scheduleInterview = (data) => API.post("/interviews", data);
export const updateInterview = (id, data) => API.patch(`/interviews/${id}`, data);

// ─── Analytics ────────────────────────────────────────────────────────────────
export const getPlacementAnalytics = () => API.get("/analytics/placements");
export const getDepartmentAnalytics = () => API.get("/analytics/departments");
export const getCompanyAnalytics = () => API.get("/analytics/companies");

export default API;
