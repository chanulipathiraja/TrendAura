import axios from "axios";

const API_URL = "http://localhost:5000/api";

// ========================================
// AXIOS INSTANCE
// ========================================

const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// ========================================
// AUTOMATIC TOKEN
// ========================================

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// ========================================
// REGISTER
// ========================================

export const registerUser = async (userData) => {
  const response = await api.post(
    "/auth/register",
    userData
  );

  return response.data;
};

// ========================================
// LOGIN
// ========================================

export const loginUser = async (credentials) => {
  const response = await api.post(
    "/auth/login",
    credentials
  );

  return response.data;
};

// ========================================
// GET PROFILE
// ========================================

export const getUserProfile = async () => {
  const response = await api.get(
    "/auth/profile"
  );

  return response.data;
};

// ========================================
// LOGOUT
// ========================================

export const logoutUser = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  localStorage.removeItem("currentUser");

  window.dispatchEvent(
    new Event("authChanged")
  );
};

// ========================================
// DEFAULT EXPORT
// ========================================

export default api;