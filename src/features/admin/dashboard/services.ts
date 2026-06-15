import type { ICourse } from "#/features/shared/courses/types/course";
import type { IEnrollment } from "#/features/shared/enrollments/types.ts";
import type { IStudent } from "#/features/shared/students/types.ts";
import type { ITransaction } from "#/features/shared/transactions/types.ts";
import type { IPaginatedResponse } from "#/types";
import { axiosInstance } from "@/lib/api-client";
import type { IAdminDashboardOverview, IAdminDashboardRevenue } from "./types";

export const fetchAdminDashboardOverview = async () => {
	const { data } = await axiosInstance.get<IAdminDashboardOverview>(
		"/admin/dashboard/overview",
	);
	return data;
};

export const fetchAdminDashboardRevenue = async (params?: {
	range?: string;
	from?: string;
	to?: string;
}) => {
	const { data } = await axiosInstance.get<IAdminDashboardRevenue>(
		"/admin/dashboard/revenue",
		{ params },
	);
	return data;
};

export const fetchAdminDashboardCourses = async (params?: {
	cursor?: string;
	limit?: number;
	search?: string;
	isPublished?: boolean;
}) => {
	const { data } = await axiosInstance.get<IPaginatedResponse<ICourse>>(
		"/admin/dashboard/courses",
		{ params },
	);
	return data;
};

export const fetchAdminDashboardStudents = async (params?: {
	cursor?: string;
	limit?: number;
	search?: string;
}) => {
	const { data } = await axiosInstance.get<IPaginatedResponse<IStudent>>(
		"/admin/dashboard/students",
		{ params },
	);
	return data;
};

export const fetchAdminDashboardEnrollments = async (params?: {
	cursor?: string;
	limit?: number;
	status?: string;
}) => {
	const { data } = await axiosInstance.get<IPaginatedResponse<IEnrollment>>(
		"/admin/dashboard/enrollments",
		{ params },
	);
	return data;
};

export const fetchAdminDashboardTransactions = async (params?: {
	status?: string;
	cursor?: string;
	limit?: number;
}) => {
	const { data } = await axiosInstance.get<IPaginatedResponse<ITransaction>>(
		"/admin/dashboard/transactions",
		{ params },
	);
	return data;
};
