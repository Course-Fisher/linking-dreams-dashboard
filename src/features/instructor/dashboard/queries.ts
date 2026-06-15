import { queryOptions } from "@tanstack/react-query";
import { instructorDashboardKeys } from "./constants";
import {
	fetchInstructorDashboardCourses,
	fetchInstructorDashboardEnrollmentTrend,
	fetchInstructorDashboardEnrollments,
	fetchInstructorDashboardOverview,
	fetchInstructorDashboardRevenue,
	fetchInstructorDashboardStudents,
	fetchInstructorDashboardTransactions,
} from "./services";

export const getInstructorDashboardOverviewOptions = () => {
	return queryOptions({
		queryKey: instructorDashboardKeys.overview(),
		queryFn: fetchInstructorDashboardOverview,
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
		queryFn: () => fetchInstructorDashboardRevenue(params),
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
		queryFn: () => fetchInstructorDashboardEnrollmentTrend(params),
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
		queryFn: () => fetchInstructorDashboardCourses(params),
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
		queryFn: () => fetchInstructorDashboardStudents(params),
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
		queryFn: () => fetchInstructorDashboardEnrollments(params),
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
		queryFn: () => fetchInstructorDashboardTransactions(params),
		staleTime: 2 * 60 * 1000,
	});
};
