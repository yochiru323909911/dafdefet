
import axios from "axios";

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

export function getAssetUrl(path) {
  if (!path) return "";
  if (/^https?:\/\//i.test(path)) return path;

  const baseUrl = API_BASE_URL.replace(/\/+$/, "");
  return baseUrl ? `${baseUrl}${path.startsWith("/") ? path : `/${path}`}` : path;
}

const api = axios.create({
    baseURL: `${API_BASE_URL.replace(/\/+$/, "")}/api`,
    headers: {
        "Content-Type": "application/json"
    }
});

// Request Interceptor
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

export function getAuthHeaders(headers = {}) {
  const token = localStorage.getItem('token');
  if (!token) {
    throw new Error('יש להתחבר כדי לבצע פעולה זו.');
  }

  return {
    ...headers,
    Authorization: `Bearer ${token}`,
  };
}


export default api;