import { queryOptions } from "@tanstack/react-query";
import type {
	CursorSearchPaginationParams,
	CursorStatusPaginationParams,
	DateRangeParams,
} from "#/types";
import { instructorDashboardKeys } from "./constants";
import {
	fetchInstructorActionItems,
	fetchInstructorClasses,
	fetchInstructorDashboardCourses,
	fetchInstructorDashboardEnrollments,
	fetchInstructorDashboardEnrollmentTrend,
	fetchInstructorDashboardOverview,
	fetchInstructorDashboardRevenue,
	fetchInstructorDashboardStudents,
	fetchInstructorDashboardTransactions,
	fetchInstructorTeachingToday,
} from "./services";
import type { IInstructorClassesParams } from "./types";

export const getInstructorDashboardOverviewOptions = () => {
	return queryOptions({
		queryKey: instructorDashboardKeys.overview(),
		queryFn: fetchInstructorDashboardOverview,
		staleTime: 5 * 60 * 1000,
		gcTime: 10 * 60 * 1000,
	});
};

export const getInstructorDashboardRevenueOptions = (
	params?: DateRangeParams,
) => {
	return queryOptions({
		queryKey: instructorDashboardKeys.revenue(params),
		queryFn: () => fetchInstructorDashboardRevenue(params),
		staleTime: 5 * 60 * 1000,
		gcTime: 10 * 60 * 1000,
	});
};

export const getInstructorDashboardEnrollmentTrendOptions = (
	params?: DateRangeParams,
) => {
	return queryOptions({
		queryKey: instructorDashboardKeys.enrollmentTrend(params),
		queryFn: () => fetchInstructorDashboardEnrollmentTrend(params),
		staleTime: 5 * 60 * 1000,
		gcTime: 10 * 60 * 1000,
	});
};

export const getInstructorDashboardCoursesOptions = (
	params?: CursorSearchPaginationParams & { isPublished?: boolean },
) => {
	return queryOptions({
		queryKey: instructorDashboardKeys.courses(params),
		queryFn: () => fetchInstructorDashboardCourses(params),
		staleTime: 2 * 60 * 1000,
	});
};

export const getInstructorDashboardStudentsOptions = (
	params?: CursorSearchPaginationParams,
) => {
	return queryOptions({
		queryKey: instructorDashboardKeys.students(params),
		queryFn: () => fetchInstructorDashboardStudents(params),
		staleTime: 2 * 60 * 1000,
	});
};

export const getInstructorDashboardEnrollmentsOptions = (
	params?: CursorStatusPaginationParams,
) => {
	return queryOptions({
		queryKey: instructorDashboardKeys.enrollments(params),
		queryFn: () => fetchInstructorDashboardEnrollments(params),
		staleTime: 2 * 60 * 1000,
	});
};

export const getInstructorDashboardTransactionsOptions = (
	params?: CursorStatusPaginationParams,
) => {
	return queryOptions({
		queryKey: instructorDashboardKeys.transactions(params),
		queryFn: () => fetchInstructorDashboardTransactions(params),
		staleTime: 2 * 60 * 1000,
	});
};

export const getInstructorTeachingTodayOptions = () => {
	return queryOptions({
		queryKey: instructorDashboardKeys.teachingToday(),
		queryFn: fetchInstructorTeachingToday,
		staleTime: 30 * 1000,
		refetchInterval: 60 * 1000,
	});
};

export const getInstructorActionItemsOptions = () => {
	return queryOptions({
		queryKey: instructorDashboardKeys.actionItems(),
		queryFn: fetchInstructorActionItems,
		staleTime: 60 * 1000,
	});
};

export const getInstructorClassesOptions = (
	params?: IInstructorClassesParams,
) => {
	return queryOptions({
		queryKey: instructorDashboardKeys.classes(params),
		queryFn: () => fetchInstructorClasses(params),
		staleTime: 30 * 1000,
	});
};
