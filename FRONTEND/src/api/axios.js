import axios from "axios";

const api = axios.create({
    baseURL: "http://localhost:3000/api",
    headers: {
        "Content-Type": "application/json",
    },
});

// Automatically attach JWT token if logged in
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("sphere_token");
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Auto-logout and redirect to /login if JWT token is invalid or expired
api.interceptors.response.use(
    (response) => response,
    (error) => {
        const status = error.response?.status;
        const message = (error.response?.data?.message || "").toLowerCase();
        const isAuthFailure =
            status === 401 || (status === 403 && message.includes("token"));

        if (isAuthFailure && window.location.pathname !== "/login") {
            localStorage.removeItem("sphere_token");
            localStorage.removeItem("sphere_user");
            window.location.href = "/login";
        }
        return Promise.reject(error);
    }
);

export default api;