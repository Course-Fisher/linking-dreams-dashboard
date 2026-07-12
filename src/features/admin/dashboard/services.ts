import type { ICourse } from "#/features/admin/courses/types";
import type {
	IEnrollment,
	ITransaction,
} from "#/features/admin/enrollments/types";
import type { IStudent } from "#/features/admin/students/types";
import type {
	CursorSearchPaginationParams,
	CursorStatusPaginationParams,
	DateRangeParams,
	IPaginatedResponse,
} from "#/types";
import { axiosInstance } from "@/lib/api-client";
import type { IAdminDashboardOverview, IAdminDashboardRevenue } from "./types";

export const fetchAdminDashboardOverview = async () => {
	const { data } = await axiosInstance.get<IAdminDashboardOverview>(
		"/dashboard/overview",
	);
	return data;
};

export const fetchAdminDashboardRevenue = async (params?: DateRangeParams) => {
	const { data } = await axiosInstance.get<IAdminDashboardRevenue>(
		"/dashboard/revenue",
		{ params },
	);
	return data;
};

export const fetchAdminDashboardCourses = async (
	params?: CursorSearchPaginationParams & { isPublished?: boolean },
) => {
	const { data } = await axiosInstance.get<IPaginatedResponse<ICourse>>(
		"/dashboard/courses",
		{ params },
	);
	return data;
};

export const fetchAdminDashboardStudents = async (
	params?: CursorSearchPaginationParams,
) => {
	const { data } = await axiosInstance.get<IPaginatedResponse<IStudent>>(
		"/dashboard/students",
		{ params },
	);
	return data;
};

export const fetchAdminDashboardEnrollments = async (
	params?: CursorStatusPaginationParams,
) => {
	const { data } = await axiosInstance.get<IPaginatedResponse<IEnrollment>>(
		"/dashboard/enrollments",
		{ params },
	);
	return data;
};

export const fetchAdminDashboardTransactions = async (
	params?: CursorStatusPaginationParams,
) => {
	const { data } = await axiosInstance.get<IPaginatedResponse<ITransaction>>(
		"/dashboard/transactions",
		{ params },
	);
	return data;
};
