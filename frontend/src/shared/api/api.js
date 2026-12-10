import axios from "axios";

const apiOrigin = (import.meta.env.VITE_API_ORIGIN?.trim() ?? "").replace(/\/+$/, "");

const api = axios.create({
    baseURL: `${apiOrigin}/api`,
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

export const getApiErrorMessage = (error, fallback) =>
    error.response?.data?.message || error.response?.data?.detail || fallback;

export default api;
