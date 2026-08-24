import { axiosInstance } from "#/lib/api-client";
import type { IStudentActivityResponse, IStudentDetail } from "./types";

export async function fetchAdminStudentDetail(id: string) {
	const { data } = await axiosInstance.get<IStudentDetail>(
		`/admin/students/${id}`,
	);
	return data;
}

export async function fetchAdminStudentActivity(
	id: string,
	params?: { limit?: number },
) {
	const { data } = await axiosInstance.get<IStudentActivityResponse>(
		`/admin/students/${id}/activity`,
		{ params },
	);
	return data;
}
