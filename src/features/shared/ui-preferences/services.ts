import { axiosInstance } from "#/lib/api-client";
import type { IUpdateUiPreferencesPayload } from "./schema";
import type { IUiPreferences } from "./types";

export async function getUiPreferences(): Promise<IUiPreferences> {
	const { data } = await axiosInstance.get<IUiPreferences>("/ui-preferences");
	return data;
}

export async function updateUiPreferences(
	payload: IUpdateUiPreferencesPayload,
): Promise<IUiPreferences> {
	const { data } = await axiosInstance.patch<IUiPreferences>(
		"/ui-preferences",
		payload,
	);
	return data;
}

export async function resetUiPreferences(): Promise<IUiPreferences> {
	const { data } =
		await axiosInstance.delete<IUiPreferences>("/ui-preferences");
	return data;
}
