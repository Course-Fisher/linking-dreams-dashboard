import { createIsomorphicFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import axios from "axios";
import { toast } from "sonner";
import { getLocale } from "#/lib/i18n/locale";
import { fallbackMessages } from "#/lib/i18n/messages.generated";

export const API_BASE_URL = import.meta.env.VITE_API_URL;

function serializeParams(params: Record<string, unknown>): string {
	const search = new URLSearchParams();
	for (const [key, value] of Object.entries(params)) {
		if (value === undefined || value === null) continue;
		if (Array.isArray(value)) {
			for (const item of value) search.append(key, String(item));
		} else {
			search.append(key, String(value));
		}
	}
	return search.toString();
}

const api = axios.create({
	baseURL: API_BASE_URL,
	withCredentials: true,
	headers: {
		"Content-Type": "application/json",
	},
	paramsSerializer: serializeParams,
});

const forwardedCookie = createIsomorphicFn()
	.server(() => {
		try {
			return getRequestHeader("cookie");
		} catch {
			return undefined;
		}
	})
	.client(() => undefined);

api.interceptors.request.use((config) => {
	config.headers.set("Accept-Language", getLocale());
	config.headers.set("X-Client-Type", "dashboard");
	const cookie = forwardedCookie();
	if (cookie) config.headers.set("Cookie", cookie);
	return config;
});

api.interceptors.response.use(
	(response) => response,
	(error: import("axios").AxiosError<{ message: string }>) => {
		if (axios.isCancel(error)) return Promise.reject(error);
		if (error.config?.headers.get("X-Silent-Error") === "true") {
			return Promise.reject(error);
		}
		const method = (error.config?.method ?? "get").toLowerCase();
		if (method === "get" || method === "head") {
			return Promise.reject(error);
		}
		const message =
			error.response?.data?.message || fallbackMessages["errors.generic"];
		toast.error(message);
		return Promise.reject(error);
	},
);

export const silentRequestConfig = {
	headers: { "X-Silent-Error": "true" },
};

export { api as axiosInstance };
export default api;
