import { queryOptions } from "@tanstack/react-query";
import type { ICourse } from "#/features/shared/courses/types/course";
import type { IEnrollment } from "#/features/shared/enrollments/types.ts";
import type { IStudent } from "#/features/shared/students/types.ts";
import type { ITransaction } from "#/features/shared/transactions/types.ts";
import { axiosInstance } from "@/lib/api-client";

export interface IAdminDashboardOverview {
	totalCourses: number;
	totalStudents: number;
	totalEnrollments: number;
	totalRevenue: string;
	publishedCourses: number;
	draftCourses: number;
	activeEnrollments: number;
	completedEnrollments: number;
	pendingTransactions: number;
}

export interface IAdminDashboardRevenue {
	total: string;
	byMonth: { month: string; amount: string }[];
	byCourse: { courseId: number; courseTitle: string; amount: string }[];
}

import type { IPaginatedResponse } from "#/types";

export const adminDashboardKeys = {
	all: ["admin", "dashboard"] as const,
	overview: () => [...adminDashboardKeys.all, "overview"] as const,
	revenue: (params?: Record<string, unknown>) =>
		[...adminDashboardKeys.all, "revenue", params] as const,
	courses: (params?: Record<string, unknown>) =>
		[...adminDashboardKeys.all, "courses", params] as const,
	students: (params?: Record<string, unknown>) =>
		[...adminDashboardKeys.all, "students", params] as const,
	enrollments: (params?: Record<string, unknown>) =>
		[...adminDashboardKeys.all, "enrollments", params] as const,
	transactions: (params?: Record<string, unknown>) =>
		[...adminDashboardKeys.all, "transactions", params] as const,
};

export const getAdminDashboardOverviewOptions = () => {
	return queryOptions({
		queryKey: adminDashboardKeys.overview(),
		queryFn: async () => {
			const { data } = await axiosInstance.get<IAdminDashboardOverview>(
				"/admin/dashboard/overview",
			);
			return data;
		},
		staleTime: 5 * 60 * 1000,
		gcTime: 10 * 60 * 1000,
	});
};

export const getAdminDashboardRevenueOptions = (params?: {
	range?: string;
	from?: string;
	to?: string;
}) => {
	return queryOptions({
		queryKey: adminDashboardKeys.revenue(params),
		queryFn: async () => {
			const { data } = await axiosInstance.get<IAdminDashboardRevenue>(
				"/admin/dashboard/revenue",
				{ params },
			);
			return data;
		},
		staleTime: 5 * 60 * 1000,
		gcTime: 10 * 60 * 1000,
	});
};

export const getAdminDashboardCoursesOptions = (params?: {
	cursor?: string;
	limit?: number;
	search?: string;
	isPublished?: boolean;
}) => {
	return queryOptions({
		queryKey: adminDashboardKeys.courses(params),
		queryFn: async () => {
			const { data } = await axiosInstance.get<IPaginatedResponse<ICourse>>(
				"/admin/dashboard/courses",
				{ params },
			);
			return data;
		},
		staleTime: 2 * 60 * 1000,
	});
};

export const getAdminDashboardStudentsOptions = (params?: {
	cursor?: string;
	limit?: number;
	search?: string;
}) => {
	return queryOptions({
		queryKey: adminDashboardKeys.students(params),
		queryFn: async () => {
			const { data } = await axiosInstance.get<IPaginatedResponse<IStudent>>(
				"/admin/dashboard/students",
				{ params },
			);
			return data;
		},
		staleTime: 2 * 60 * 1000,
	});
};

export const getAdminDashboardEnrollmentsOptions = (params?: {
	cursor?: string;
	limit?: number;
	status?: string;
}) => {
	return queryOptions({
		queryKey: adminDashboardKeys.enrollments(params),
		queryFn: async () => {
			const { data } = await axiosInstance.get<IPaginatedResponse<IEnrollment>>(
				"/admin/dashboard/enrollments",
				{ params },
			);
			return data;
		},
		staleTime: 2 * 60 * 1000,
	});
};

export const getAdminDashboardTransactionsOptions = (params?: {
	status?: string;
	cursor?: string;
	limit?: number;
}) => {
	return queryOptions({
		queryKey: adminDashboardKeys.transactions(params),
		queryFn: async () => {
			const { data } = await axiosInstance.get<
				IPaginatedResponse<ITransaction>
			>("/admin/dashboard/transactions", { params });
			return data;
		},
		staleTime: 2 * 60 * 1000,
	});
};
