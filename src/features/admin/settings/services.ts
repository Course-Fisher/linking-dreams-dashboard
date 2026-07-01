import { axiosInstance } from "#/lib/api-client";
import type { IAppSettings, IUpdateSettingsPayload } from "./types";

export const fetchSettings = async () => {
	const { data } = await axiosInstance.get<IAppSettings>("/admin/settings");
	return data;
};

export const updateSettings = async (payload: IUpdateSettingsPayload) => {
	const { data } = await axiosInstance.patch<IAppSettings>(
		"/admin/settings",
		payload,
	);
	return data;
};
