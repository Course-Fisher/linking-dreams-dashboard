import axios from "axios";
import { toast } from "sonner";
import { getLocale } from "#/lib/i18n/locale";
import { fallbackMessages } from "#/lib/i18n/messages.generated";

export const API_BASE_URL = import.meta.env.VITE_API_URL;

const api = axios.create({
	baseURL: API_BASE_URL,
	withCredentials: true,
	headers: {
		"Content-Type": "application/json",
	},
});

api.interceptors.request.use((config) => {
	config.headers.set("Accept-Language", getLocale());
	return config;
});

api.interceptors.response.use(
	(response) => response,
	(error: import("axios").AxiosError<{ message: string }>) => {
		if (axios.isCancel(error)) return Promise.reject(error);
		const message =
			error.response?.data?.message || fallbackMessages["errors.generic"];
		toast.error(message);
		return Promise.reject(error);
	},
);

export { api as axiosInstance };
export default api;
