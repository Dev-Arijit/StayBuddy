import axios from "axios";

const API = axios.create({
  timeout: 30000,
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});

// Auto-attach token to every request
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// Ignore late 401s from earlier sessions. Routing belongs to the protected page.
API.interceptors.response.use(
  (response) => response,
  (error) => {
    const token = localStorage.getItem("token");
    if (
      token &&
      error.response?.status === 401 &&
      error.config?.headers.Authorization === "Bearer " + token &&
      !["/auth/login", "/auth/register"].includes(error.config.url)
    ) {
      localStorage.removeItem("token");
      window.dispatchEvent(new Event("session-expired"));
    }
    return Promise.reject(error);
  },
);

export default API;
