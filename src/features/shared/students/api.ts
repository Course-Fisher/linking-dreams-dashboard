import { queryOptions } from "@tanstack/react-query";
import type { IStudent } from "#/features/shared/students/types";
import type { IPaginatedResponse } from "#/types";
import { axiosInstance } from "@/lib/api-client";

export const studentsKeys = {
	all: ["students"] as const,
	lists: (params?: Record<string, unknown>) =>
		[...studentsKeys.all, "list", params] as const,
	listsByCourse: (courseId: string, params?: Record<string, unknown>) =>
		[...studentsKeys.all, "list", courseId, params] as const,
	detail: (id: string) => [...studentsKeys.all, "detail", id] as const,
	dashboardAdmin: (params?: Record<string, unknown>) =>
		[...studentsKeys.all, "dashboard", "admin", params] as const,
	dashboardInstructor: (params?: Record<string, unknown>) =>
		[...studentsKeys.all, "dashboard", "instructor", params] as const,
};

export const getStudentsOptions = (params?: {
	cursor?: string;
	limit?: number;
	search?: string;
}) => {
	return queryOptions({
		queryKey: studentsKeys.lists(params),
		queryFn: async () => {
			const { data } = await axiosInstance.get<IPaginatedResponse<IStudent>>(
				"/students",
				{ params },
			);
			return data;
		},
	});
};

export const getCourseStudentsOptions = (
	courseId: string,
	params?: { cursor?: string; limit?: number },
) => {
	return queryOptions({
		queryKey: studentsKeys.listsByCourse(courseId, params),
		queryFn: async () => {
			const { data } = await axiosInstance.get<IPaginatedResponse<IStudent>>(
				`/courses/${courseId}/students`,
				{ params },
			);
			return data;
		},
	});
};

export const getStudentOptions = (id: string) => {
	return queryOptions({
		queryKey: studentsKeys.detail(id),
		queryFn: async () => {
			const { data } = await axiosInstance.get<IStudent>(`/students/${id}`);
			return data;
		},
	});
};

export const getAdminDashboardStudentsOptions = (params?: {
	cursor?: string;
	limit?: number;
	search?: string;
}) => {
	return queryOptions({
		queryKey: studentsKeys.dashboardAdmin(params),
		queryFn: async () => {
			const { data } = await axiosInstance.get<IPaginatedResponse<IStudent>>(
				"/admin/dashboard/students",
				{ params },
			);
			return data;
		},
	});
};

export const getInstructorDashboardStudentsOptions = (params?: {
	cursor?: string;
	limit?: number;
	search?: string;
}) => {
	return queryOptions({
		queryKey: studentsKeys.dashboardInstructor(params),
		queryFn: async () => {
			const { data } = await axiosInstance.get<IPaginatedResponse<IStudent>>(
				"/instructor/dashboard/students",
				{ params },
			);
			return data;
		},
	});
};
