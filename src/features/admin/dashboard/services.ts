import type { ICourse } from "#/features/shared/courses/types";
import type { IEnrollment } from "#/features/shared/enrollments/types.ts";
import type { IStudent } from "#/features/shared/students/types.ts";
import type { ITransaction } from "#/features/shared/transactions/types.ts";
import type { CursorSearchPaginationParams, CursorStatusPaginationParams, DateRangeParams, IPaginatedResponse } from "#/types";
import { axiosInstance } from "@/lib/api-client";
import type { IAdminDashboardOverview, IAdminDashboardRevenue } from "./types";

export const fetchAdminDashboardOverview = async () => {
	const { data } = await axiosInstance.get<IAdminDashboardOverview>(
		"/admin/dashboard/overview",
	);
	return data;
};

export const fetchAdminDashboardRevenue = async (params?: DateRangeParams) => {
	const { data } = await axiosInstance.get<IAdminDashboardRevenue>(
		"/admin/dashboard/revenue",
		{ params },
	);
	return data;
};

export const fetchAdminDashboardCourses = async (params?: CursorSearchPaginationParams & { isPublished?: boolean }) => {
	const { data } = await axiosInstance.get<IPaginatedResponse<ICourse>>(
		"/admin/dashboard/courses",
		{ params },
	);
	return data;
};

export const fetchAdminDashboardStudents = async (params?: CursorSearchPaginationParams) => {
	const { data } = await axiosInstance.get<IPaginatedResponse<IStudent>>(
		"/admin/dashboard/students",
		{ params },
	);
	return data;
};

export const fetchAdminDashboardEnrollments = async (params?: CursorStatusPaginationParams) => {
	const { data } = await axiosInstance.get<IPaginatedResponse<IEnrollment>>(
		"/admin/dashboard/enrollments",
		{ params },
	);
	return data;
};

export const fetchAdminDashboardTransactions = async (params?: CursorStatusPaginationParams) => {
	const { data } = await axiosInstance.get<IPaginatedResponse<ITransaction>>(
		"/admin/dashboard/transactions",
		{ params },
	);
	return data;
};
