import { queryOptions } from "@tanstack/react-query";
import { adminDashboardKeys } from "./constants";
import {
	fetchAdminDashboardCourses,
	fetchAdminDashboardEnrollments,
	fetchAdminDashboardOverview,
	fetchAdminDashboardRevenue,
	fetchAdminDashboardStudents,
	fetchAdminDashboardTransactions,
} from "./services";

export const getAdminDashboardOverviewOptions = () => {
	return queryOptions({
		queryKey: adminDashboardKeys.overview(),
		queryFn: fetchAdminDashboardOverview,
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
		queryFn: () => fetchAdminDashboardRevenue(params),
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
		queryFn: () => fetchAdminDashboardCourses(params),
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
		queryFn: () => fetchAdminDashboardStudents(params),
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
		queryFn: () => fetchAdminDashboardEnrollments(params),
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
		queryFn: () => fetchAdminDashboardTransactions(params),
		staleTime: 2 * 60 * 1000,
	});
};
