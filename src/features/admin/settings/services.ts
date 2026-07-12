import { axiosInstance } from "#/lib/api-client";
import type { IAppSettings, IUpdateSettingsPayload } from "./types";

export const fetchSettings = async () => {
	const { data } = await axiosInstance.get<IAppSettings>("/settings");
	return data;
};

export const updateSettings = async (payload: IUpdateSettingsPayload) => {
	const { data } = await axiosInstance.patch<IAppSettings>(
		"/settings",
		payload,
	);
	return data;
};
