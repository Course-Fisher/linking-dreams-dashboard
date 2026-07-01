import { axiosInstance } from "#/lib/api-client";
import type { IStudentActivityResponse, IStudentDetail } from "./types";

export async function fetchInstructorStudentDetail(id: string) {
	const { data } = await axiosInstance.get<IStudentDetail>(
		`/instructor/students/${id}`,
	);
	return data;
}

export async function fetchInstructorStudentActivity(
	id: string,
	params?: { limit?: number },
) {
	const { data } = await axiosInstance.get<IStudentActivityResponse>(
		`/instructor/students/${id}/activity`,
		{ params },
	);
	return data;
}
