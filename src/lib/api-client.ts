import axios from "axios";
import { toast } from "sonner";

export const API_BASE_URL =
	import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

const axiosInstance = axios.create({
	baseURL: API_BASE_URL,
	withCredentials: true,
	headers: {
		"Content-Type": "application/json",
	},
});

axiosInstance.interceptors.response.use(
	(response) => response,
	(error: import("axios").AxiosError<{ message: string }>) => {
		const message =
			error.response?.data?.message || "Something went wrong";
		toast.error(message);
		return Promise.reject(error);
	},
);

export default axiosInstance;
export { axiosInstance };
