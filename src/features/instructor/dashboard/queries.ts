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
	fetchInstructorHome,
	fetchInstructorDashboardCourses,
	fetchInstructorDashboardEnrollments,
	fetchInstructorDashboardEnrollmentTrend,
	fetchInstructorDashboardOverview,
	fetchInstructorDashboardRevenue,
	fetchInstructorDashboardStudents,
	fetchInstructorDashboardTransactions,
	fetchInstructorTeachingToday,
} from "./services";
import type { IInstructorClassesParams, IInstructorHome } from "./types";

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

export const getInstructorClassesOptions = (
	params?: IInstructorClassesParams,
) => {
	return queryOptions({
		queryKey: instructorDashboardKeys.classes(params),
		queryFn: () => fetchInstructorClasses(params),
		staleTime: 30 * 1000,
	});
};

const LIVE_WATCH_MINUTES = 30;
const LIVE_POLL_MS = 60 * 1000;

function hasImminentClass(data: IInstructorHome | undefined) {
	if (!data) return false;
	if (data.teaching.live.length > 0) return true;

	const horizon = Date.now() + LIVE_WATCH_MINUTES * 60 * 1000;
	return data.teaching.today.some((item) => {
		if (!item.liveStartedAt) return false;
		const start = new Date(item.liveStartedAt).getTime();
		return start <= horizon;
	});
}

export const getInstructorHomeOptions = () => {
	return queryOptions({
		queryKey: instructorDashboardKeys.home(),
		queryFn: fetchInstructorHome,
		staleTime: 60 * 1000,
		refetchInterval: (query) =>
			hasImminentClass(query.state.data) ? LIVE_POLL_MS : false,
	});
};
