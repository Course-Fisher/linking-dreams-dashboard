import type { IStudent } from "#/features/shared/students/types";
import type { CursorPaginationParams, CursorSearchPaginationParams, IPaginatedResponse } from "#/types";
import { axiosInstance } from "@/lib/api-client";

export async function fetchStudents(params?: CursorSearchPaginationParams) {
	const { data } = await axiosInstance.get<IPaginatedResponse<IStudent>>(
		"/students",
		{ params },
	);
	return data;
}

export async function fetchCourseStudents(
	courseId: string,
	params?: CursorPaginationParams,
) {
	const { data } = await axiosInstance.get<IPaginatedResponse<IStudent>>(
		`/courses/${courseId}/students`,
		{ params },
	);
	return data;
}

export async function fetchStudent(id: string) {
	const { data } = await axiosInstance.get<IStudent>(`/students/${id}`);
	return data;
}

export async function fetchAdminDashboardStudents(params?: CursorSearchPaginationParams) {
	const { data } = await axiosInstance.get<IPaginatedResponse<IStudent>>(
		"/admin/dashboard/students",
		{ params },
	);
	return data;
}

export async function fetchInstructorDashboardStudents(params?: CursorSearchPaginationParams) {
	const { data } = await axiosInstance.get<IPaginatedResponse<IStudent>>(
		"/instructor/dashboard/students",
		{ params },
	);
	return data;
}
