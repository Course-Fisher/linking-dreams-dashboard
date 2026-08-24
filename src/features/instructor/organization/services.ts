import type { IOrganization } from "#/features/shared/organization/types";
import { axiosInstance, silentRequestConfig } from "#/lib/api-client";

export const fetchInstructorAccess = async (silent = false) => {
	const { data } = await axiosInstance.get<IOrganization>(
		"/instructor/me",
		silent ? silentRequestConfig : undefined,
	);
	return data;
};
