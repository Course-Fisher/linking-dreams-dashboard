import type { IEnrollment } from "./types";
import type { CursorStatusPaginationParams, IPaginatedResponse } from "#/types";
import { axiosInstance } from "@/lib/api-client";

export async function getCourseEnrollments(
	courseId: string,
	params?: CursorStatusPaginationParams,
): Promise<IPaginatedResponse<IEnrollment>> {
	const { data } = await axiosInstance.get<IPaginatedResponse<IEnrollment>>(
		`/courses/${courseId}/enrollments`,
		{ params },
	);
	return data;
}

export async function getAdminDashboardEnrollments(params?: CursorStatusPaginationParams): Promise<IPaginatedResponse<IEnrollment>> {
	const { data } = await axiosInstance.get<IPaginatedResponse<IEnrollment>>(
		"/admin/dashboard/enrollments",
		{ params },
	);
	return data;
}

export async function getInstructorDashboardEnrollments(params?: CursorStatusPaginationParams): Promise<IPaginatedResponse<IEnrollment>> {
	const { data } = await axiosInstance.get<IPaginatedResponse<IEnrollment>>(
		"/instructor/dashboard/enrollments",
		{ params },
	);
	return data;
}
