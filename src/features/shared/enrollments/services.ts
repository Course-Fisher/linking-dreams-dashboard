import type { IEnrollment } from "./types";
import type { IPaginatedResponse } from "#/types";
import { axiosInstance } from "@/lib/api-client";

export async function getCourseEnrollments(
	courseId: string,
	params?: { cursor?: string; limit?: number; status?: string },
): Promise<IPaginatedResponse<IEnrollment>> {
	const { data } = await axiosInstance.get<IPaginatedResponse<IEnrollment>>(
		`/courses/${courseId}/enrollments`,
		{ params },
	);
	return data;
}

export async function getAdminDashboardEnrollments(params?: {
	cursor?: string;
	limit?: number;
	status?: string;
}): Promise<IPaginatedResponse<IEnrollment>> {
	const { data } = await axiosInstance.get<IPaginatedResponse<IEnrollment>>(
		"/admin/dashboard/enrollments",
		{ params },
	);
	return data;
}

export async function getInstructorDashboardEnrollments(params?: {
	cursor?: string;
	limit?: number;
	status?: string;
}): Promise<IPaginatedResponse<IEnrollment>> {
	const { data } = await axiosInstance.get<IPaginatedResponse<IEnrollment>>(
		"/instructor/dashboard/enrollments",
		{ params },
	);
	return data;
}
