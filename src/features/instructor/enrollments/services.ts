import type { CursorStatusPaginationParams, IPaginatedResponse } from "#/types";
import { axiosInstance } from "#/lib/api-client";
import type { IEnrollment, IPagedResponse } from "./types";

export interface EnrollmentsPageParams {
	status?: string;
	page?: number;
	limit?: number;
}

export async function getCourseEnrollments(
	courseId: string,
	params?: CursorStatusPaginationParams,
): Promise<IPaginatedResponse<IEnrollment>> {
	const { data } = await axiosInstance.get<IPaginatedResponse<IEnrollment>>(
		`/instructor/courses/${courseId}/enrollments`,
		{ params },
	);
	return data;
}

export async function getInstructorDashboardEnrollments(
	params?: EnrollmentsPageParams,
): Promise<IPagedResponse<IEnrollment>> {
	const { data } = await axiosInstance.get<IPagedResponse<IEnrollment>>(
		"/instructor/dashboard/enrollments",
		{ params },
	);
	return data;
}
