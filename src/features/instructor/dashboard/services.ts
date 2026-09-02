import type { ICourse } from "#/features/instructor/courses/types";
import type {
	IEnrollment,
	ITransaction,
} from "#/features/instructor/enrollments/types";
import type { IStudent } from "#/features/instructor/students/types";
import type {
	CursorSearchPaginationParams,
	CursorStatusPaginationParams,
	DateRangeParams,
	IPaginatedResponse,
} from "#/types";
import { axiosInstance } from "@/lib/api-client";
import type {
	IEnrollmentTrend,
	IInstructorActionItems,
	IInstructorClassesPage,
	IInstructorClassesParams,
	IInstructorDashboardOverview,
	IInstructorDashboardRevenue,
	ITeachingToday,
} from "./types";

export const fetchInstructorDashboardOverview = async () => {
	const { data } = await axiosInstance.get<IInstructorDashboardOverview>(
		"/instructor/dashboard/overview",
	);
	return data;
};

export const fetchInstructorDashboardRevenue = async (
	params?: DateRangeParams,
) => {
	const { data } = await axiosInstance.get<IInstructorDashboardRevenue>(
		"/instructor/dashboard/revenue",
		{ params },
	);
	return data;
};

export const fetchInstructorDashboardEnrollmentTrend = async (
	params?: DateRangeParams,
) => {
	const { data } = await axiosInstance.get<IEnrollmentTrend[]>(
		"/instructor/dashboard/enrollment-trend",
		{ params },
	);
	return data;
};

export const fetchInstructorDashboardCourses = async (
	params?: CursorSearchPaginationParams & { isPublished?: boolean },
) => {
	const { data } = await axiosInstance.get<IPaginatedResponse<ICourse>>(
		"/instructor/dashboard/courses",
		{ params },
	);
	return data;
};

export const fetchInstructorDashboardStudents = async (
	params?: CursorSearchPaginationParams,
) => {
	const { data } = await axiosInstance.get<IPaginatedResponse<IStudent>>(
		"/instructor/dashboard/students",
		{ params },
	);
	return data;
};

export const fetchInstructorDashboardEnrollments = async (
	params?: CursorStatusPaginationParams,
) => {
	const { data } = await axiosInstance.get<IPaginatedResponse<IEnrollment>>(
		"/instructor/dashboard/enrollments",
		{ params },
	);
	return data;
};

export const fetchInstructorDashboardTransactions = async (
	params?: CursorStatusPaginationParams,
) => {
	const { data } = await axiosInstance.get<IPaginatedResponse<ITransaction>>(
		"/instructor/dashboard/transactions",
		{ params },
	);
	return data;
};

export const fetchInstructorTeachingToday = async () => {
	const { data } = await axiosInstance.get<ITeachingToday>(
		"/instructor/dashboard/teaching-today",
	);
	return data;
};

export const fetchInstructorActionItems = async () => {
	const { data } = await axiosInstance.get<IInstructorActionItems>(
		"/instructor/dashboard/action-items",
	);
	return data;
};

export const fetchInstructorClasses = async (
	params?: IInstructorClassesParams,
) => {
	const { data } = await axiosInstance.get<IInstructorClassesPage>(
		"/instructor/dashboard/classes",
		{ params },
	);
	return data;
};
