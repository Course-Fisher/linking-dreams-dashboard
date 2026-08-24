import { axiosInstance } from "#/lib/api-client";
import type {
	IActivityFilterOptions,
	IActivityPage,
	IActivityParams,
} from "./types";

export async function fetchActivity(params?: IActivityParams) {
	const { data } = await axiosInstance.get<IActivityPage>(
		"/admin/activity",
		{ params },
	);
	return data;
}

export async function fetchActivityFilters() {
	const { data } = await axiosInstance.get<IActivityFilterOptions>(
		"/admin/activity/filters",
	);
	return data;
}
