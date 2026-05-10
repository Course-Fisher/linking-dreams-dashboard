import axios from "axios";

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // Important for maintaining Better Auth session across domains
  headers: {
    "Content-Type": "application/json",
  },
});

export default axiosInstance;
export { axiosInstance };
