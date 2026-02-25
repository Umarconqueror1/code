import axios from 'axios';

// Frontend-only build: All API calls are disabled
// This axios instance will not make actual network requests
const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || '/api',
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor - disabled for frontend-only mode
api.interceptors.request.use(
    (config) => {
        // Frontend-only: Don't send any real API requests
        // Return mock/empty responses instead
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor - disabled for frontend-only mode
api.interceptors.response.use(
    (response) => response,
    (error) => {
        return Promise.reject(error);
    }
);

export default api;
