import axios from "axios";
import { toast } from "sonner";

export const API_BASE_URL = import.meta.env.VITE_API_URL;

const api = axios.create({
	baseURL: API_BASE_URL,
	withCredentials: true,
	headers: {
		"Content-Type": "application/json",
	},
});

api.interceptors.response.use(
	(response) => response,
	(error: import("axios").AxiosError<{ message: string }>) => {
		// A request cancelled by React Query (query-key change, unmount, fast
		// navigation) is not a real failure — don't toast it.
		if (axios.isCancel(error)) return Promise.reject(error);
		const message = error.response?.data?.message || "Something went wrong";
		toast.error(message);
		return Promise.reject(error);
	},
);

export { api as axiosInstance };
export default api;
