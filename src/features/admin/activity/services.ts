import { axiosInstance } from "#/lib/api-client";
import type {
	IActivityFilterOptions,
	IActivityPage,
	IActivityParams,
} from "./types";

export async function fetchActivity(params?: IActivityParams) {
	const { data } = await axiosInstance.get<IActivityPage>(
		"/organization/activity",
		{ params },
	);
	return data;
}

export async function fetchActivityFilters() {
	const { data } = await axiosInstance.get<IActivityFilterOptions>(
		"/organization/activity/filters",
	);
	return data;
}
