import { queryOptions } from "@tanstack/react-query";
import type { IEnrollment } from "#/features/shared/enrollments/types";
import type { IPaginatedResponse } from "#/types";
import { axiosInstance } from "@/lib/api-client";

export const enrollmentsKeys = {
	all: ["enrollments"] as const,
	lists: (params?: Record<string, unknown>) =>
		[...enrollmentsKeys.all, "list", params] as const,
	listsByCourse: (courseId: string, params?: Record<string, unknown>) =>
		[...enrollmentsKeys.all, "list", courseId, params] as const,
	my: () => [...enrollmentsKeys.all, "my"] as const,
	dashboardAdmin: (params?: Record<string, unknown>) =>
		[...enrollmentsKeys.all, "dashboard", "admin", params] as const,
	dashboardInstructor: (params?: Record<string, unknown>) =>
		[...enrollmentsKeys.all, "dashboard", "instructor", params] as const,
};

export const getCourseEnrollmentsOptions = (
	courseId: string,
	params?: { cursor?: string; limit?: number; status?: string },
) => {
	return queryOptions({
		queryKey: enrollmentsKeys.listsByCourse(courseId, params),
		queryFn: async () => {
			const { data } = await axiosInstance.get<IPaginatedResponse<IEnrollment>>(
				`/courses/${courseId}/enrollments`,
				{ params },
			);
			return data;
		},
	});
};

export const getAdminDashboardEnrollmentsOptions = (params?: {
	cursor?: string;
	limit?: number;
	status?: string;
}) => {
	return queryOptions({
		queryKey: enrollmentsKeys.dashboardAdmin(params),
		queryFn: async () => {
			const { data } = await axiosInstance.get<IPaginatedResponse<IEnrollment>>(
				"/admin/dashboard/enrollments",
				{ params },
			);
			return data;
		},
	});
};

export const getInstructorDashboardEnrollmentsOptions = (params?: {
	cursor?: string;
	limit?: number;
	status?: string;
}) => {
	return queryOptions({
		queryKey: enrollmentsKeys.dashboardInstructor(params),
		queryFn: async () => {
			const { data } = await axiosInstance.get<IPaginatedResponse<IEnrollment>>(
				"/instructor/dashboard/enrollments",
				{ params },
			);
			return data;
		},
	});
};
