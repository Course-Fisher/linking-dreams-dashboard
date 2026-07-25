import {
	infiniteQueryOptions,
	keepPreviousData,
	queryOptions,
} from "@tanstack/react-query";
import { fetchInstructorDashboardCourses } from "#/features/instructor/courses/services";
import type { StatusPaginationParams } from "#/types";
import { enrollmentsKeys, transactionsKeys } from "./constants";
import {
	type EnrollmentsPageParams,
	fetchInstructorEnrollment,
	fetchInstructorTransactions,
	getInstructorDashboardEnrollments,
} from "./services";

export const getInstructorEnrollmentsPageOptions = (
	params?: EnrollmentsPageParams,
) =>
	queryOptions({
		queryKey: enrollmentsKeys.dashboard(params as Record<string, unknown>),
		queryFn: () => getInstructorDashboardEnrollments(params),
		placeholderData: keepPreviousData,
	});

export const getInstructorEnrollmentOptions = (id: string) =>
	queryOptions({
		queryKey: enrollmentsKeys.detail(id),
		queryFn: () => fetchInstructorEnrollment(id),
	});

export const getInstructorEnrollmentCourseOptions = () =>
	queryOptions({
		queryKey: [...enrollmentsKeys.all, "course-options"] as const,
		queryFn: () => fetchInstructorDashboardCourses({ limit: 100 }),
		select: (page) =>
			page.data.map((course) => ({
				label: course.title,
				value: String(course.id),
			})),
	});

export const getInstructorTransactionsOptions = (
	params?: StatusPaginationParams,
) =>
	infiniteQueryOptions({
		queryKey: transactionsKeys.lists(params as Record<string, unknown>),
		queryFn: ({ pageParam }) =>
			fetchInstructorTransactions({ pageParam: pageParam as number, params }),
		initialPageParam: 1,
		getNextPageParam: (lastPage, allPages) =>
			lastPage.hasMore ? allPages.length + 1 : undefined,
	});
