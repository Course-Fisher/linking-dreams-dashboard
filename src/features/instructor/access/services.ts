import { axiosInstance, silentRequestConfig } from "#/lib/api-client";
import type { IInstructorAccess } from "./types";

export const fetchInstructorAccess = async (silent = false) => {
	const { data } = await axiosInstance.get<IInstructorAccess>(
		"/instructor/me",
		silent ? silentRequestConfig : undefined,
	);
	return data;
};
