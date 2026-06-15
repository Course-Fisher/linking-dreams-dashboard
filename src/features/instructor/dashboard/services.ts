import type { ICourse } from "#/features/shared/courses/types/course";
import type { IEnrollment } from "#/features/shared/enrollments/types.ts";
import type { IStudent } from "#/features/shared/students/types.ts";
import type { ITransaction } from "#/features/shared/transactions/types.ts";
import type { IPaginatedResponse } from "#/types";
import { axiosInstance } from "@/lib/api-client";
import type {
	IEnrollmentTrend,
	IInstructorDashboardOverview,
	IInstructorDashboardRevenue,
} from "./types";

export const fetchInstructorDashboardOverview = async () => {
	const { data } = await axiosInstance.get<IInstructorDashboardOverview>(
		"/instructor/dashboard/overview",
	);
	return data;
};

export const fetchInstructorDashboardRevenue = async (params?: {
	range?: string;
	from?: string;
	to?: string;
}) => {
	const { data } = await axiosInstance.get<IInstructorDashboardRevenue>(
		"/instructor/dashboard/revenue",
		{ params },
	);
	return data;
};

export const fetchInstructorDashboardEnrollmentTrend = async (params?: {
	range?: string;
	from?: string;
	to?: string;
}) => {
	const { data } = await axiosInstance.get<IEnrollmentTrend[]>(
		"/instructor/dashboard/enrollment-trend",
		{ params },
	);
	return data;
};

export const fetchInstructorDashboardCourses = async (params?: {
	cursor?: string;
	limit?: number;
	search?: string;
	isPublished?: boolean;
}) => {
	const { data } = await axiosInstance.get<IPaginatedResponse<ICourse>>(
		"/instructor/dashboard/courses",
		{ params },
	);
	return data;
};

export const fetchInstructorDashboardStudents = async (params?: {
	cursor?: string;
	limit?: number;
	search?: string;
}) => {
	const { data } = await axiosInstance.get<IPaginatedResponse<IStudent>>(
		"/instructor/dashboard/students",
		{ params },
	);
	return data;
};

export const fetchInstructorDashboardEnrollments = async (params?: {
	cursor?: string;
	limit?: number;
	status?: string;
}) => {
	const { data } = await axiosInstance.get<IPaginatedResponse<IEnrollment>>(
		"/instructor/dashboard/enrollments",
		{ params },
	);
	return data;
};

export const fetchInstructorDashboardTransactions = async (params?: {
	status?: string;
	cursor?: string;
	limit?: number;
}) => {
	const { data } = await axiosInstance.get<IPaginatedResponse<ITransaction>>(
		"/instructor/dashboard/transactions",
		{ params },
	);
	return data;
};
