import type { CursorStatusPaginationParams, IPaginatedResponse } from "#/types";
import { axiosInstance } from "@/lib/api-client";
import type { IEnrollment, IPagedResponse } from "./types";

// Page-based query params for the admin/instructor enrollment lists.
export interface EnrollmentsPageParams {
	status?: string;
	page?: number;
	limit?: number;
}

export async function getCourseEnrollments(
	isAdmin: boolean,
	courseId: string,
	params?: CursorStatusPaginationParams,
): Promise<IPaginatedResponse<IEnrollment>> {
	const { data } = await axiosInstance.get<IPaginatedResponse<IEnrollment>>(
		`/${isAdmin ? "admin" : "instructor"}/courses/${courseId}/enrollments`,
		{ params },
	);
	return data;
}

export async function getAdminDashboardEnrollments(
	params?: EnrollmentsPageParams,
): Promise<IPagedResponse<IEnrollment>> {
	const { data } = await axiosInstance.get<IPagedResponse<IEnrollment>>(
		"/admin/dashboard/enrollments",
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
