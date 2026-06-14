import { queryOptions } from "@tanstack/react-query";
import type { ICourse } from "#/features/shared/courses/types/course";
import type { IEnrollment } from "#/features/shared/enrollments/types.ts";
import type { IStudent } from "#/features/shared/students/types.ts";
import type { ITransaction } from "#/features/shared/transactions/types.ts";
import { axiosInstance } from "@/lib/api-client";

export interface IInstructorDashboardOverview {
	totalCourses: number;
	totalStudents: number;
	totalEnrollments: number;
	totalRevenue: string;
	publishedCourses: number;
	draftCourses: number;
	activeEnrollments: number;
	completedEnrollments: number;
	averageRating: string;
	pendingTransactions: number;
}

export interface IInstructorDashboardRevenue {
	total: string;
	byMonth: { month: string; amount: string }[];
	byCourse: { courseId: number; courseTitle: string; amount: string }[];
}

import type { IPaginatedResponse } from "#/types";

export interface IEnrollmentTrend {
	month: string;
	count: number;
}

export const instructorDashboardKeys = {
	all: ["instructor", "dashboard"] as const,
	overview: () => [...instructorDashboardKeys.all, "overview"] as const,
	revenue: (params?: Record<string, unknown>) =>
		[...instructorDashboardKeys.all, "revenue", params] as const,
	enrollmentTrend: (params?: Record<string, unknown>) =>
		[...instructorDashboardKeys.all, "enrollmentTrend", params] as const,
	courses: (params?: Record<string, unknown>) =>
		[...instructorDashboardKeys.all, "courses", params] as const,
	students: (params?: Record<string, unknown>) =>
		[...instructorDashboardKeys.all, "students", params] as const,
	enrollments: (params?: Record<string, unknown>) =>
		[...instructorDashboardKeys.all, "enrollments", params] as const,
	transactions: (params?: Record<string, unknown>) =>
		[...instructorDashboardKeys.all, "transactions", params] as const,
};

export const getInstructorDashboardOverviewOptions = () => {
	return queryOptions({
		queryKey: instructorDashboardKeys.overview(),
		queryFn: async () => {
			const { data } = await axiosInstance.get<IInstructorDashboardOverview>(
				"/instructor/dashboard/overview",
			);
			return data;
		},
		staleTime: 5 * 60 * 1000,
		gcTime: 10 * 60 * 1000,
	});
};

export const getInstructorDashboardRevenueOptions = (params?: {
	range?: string;
	from?: string;
	to?: string;
}) => {
	return queryOptions({
		queryKey: instructorDashboardKeys.revenue(params),
		queryFn: async () => {
			const { data } = await axiosInstance.get<IInstructorDashboardRevenue>(
				"/instructor/dashboard/revenue",
				{ params },
			);
			return data;
		},
		staleTime: 5 * 60 * 1000,
		gcTime: 10 * 60 * 1000,
	});
};

export const getInstructorDashboardEnrollmentTrendOptions = (params?: {
	range?: string;
	from?: string;
	to?: string;
}) => {
	return queryOptions({
		queryKey: instructorDashboardKeys.enrollmentTrend(params),
		queryFn: async () => {
			const { data } = await axiosInstance.get<IEnrollmentTrend[]>(
				"/instructor/dashboard/enrollment-trend",
				{ params },
			);
			return data;
		},
		staleTime: 5 * 60 * 1000,
		gcTime: 10 * 60 * 1000,
	});
};

export const getInstructorDashboardCoursesOptions = (params?: {
	cursor?: string;
	limit?: number;
	search?: string;
	isPublished?: boolean;
}) => {
	return queryOptions({
		queryKey: instructorDashboardKeys.courses(params),
		queryFn: async () => {
			const { data } = await axiosInstance.get<IPaginatedResponse<ICourse>>(
				"/instructor/dashboard/courses",
				{ params },
			);
			return data;
		},
		staleTime: 2 * 60 * 1000,
	});
};

export const getInstructorDashboardStudentsOptions = (params?: {
	cursor?: string;
	limit?: number;
	search?: string;
}) => {
	return queryOptions({
		queryKey: instructorDashboardKeys.students(params),
		queryFn: async () => {
			const { data } = await axiosInstance.get<IPaginatedResponse<IStudent>>(
				"/instructor/dashboard/students",
				{ params },
			);
			return data;
		},
		staleTime: 2 * 60 * 1000,
	});
};

export const getInstructorDashboardEnrollmentsOptions = (params?: {
	cursor?: string;
	limit?: number;
	status?: string;
}) => {
	return queryOptions({
		queryKey: instructorDashboardKeys.enrollments(params),
		queryFn: async () => {
			const { data } = await axiosInstance.get<IPaginatedResponse<IEnrollment>>(
				"/instructor/dashboard/enrollments",
				{ params },
			);
			return data;
		},
		staleTime: 2 * 60 * 1000,
	});
};

export const getInstructorDashboardTransactionsOptions = (params?: {
	status?: string;
	cursor?: string;
	limit?: number;
}) => {
	return queryOptions({
		queryKey: instructorDashboardKeys.transactions(params),
		queryFn: async () => {
			const { data } = await axiosInstance.get<
				IPaginatedResponse<ITransaction>
			>("/instructor/dashboard/transactions", { params });
			return data;
		},
		staleTime: 2 * 60 * 1000,
	});
};
