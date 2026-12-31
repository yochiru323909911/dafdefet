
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

// Response Interceptor
api.interceptors.response.use(
    (response) => response,
    (error) => {
        const status = error.response?.status;
        const requestUrl = error.config?.url || "";

        const isLoginRequest = requestUrl.includes("/auth/login");
        const hasToken = Boolean(
            error.config?.headers?.Authorization
        );

        if (status === 401 && hasToken && !isLoginRequest) {
            window.dispatchEvent(new Event("auth:unauthorized"));
        }

        return Promise.reject(error);
    }
);

export function getAuthHeaders(headers = {}) {
    const token = localStorage.getItem("token");

    if (!token) {
        throw new Error("יש להתחבר כדי לבצע פעולה זו.");
    }

    return {
        ...headers,
        Authorization: `Bearer ${token}`,
    };
}

export default api;