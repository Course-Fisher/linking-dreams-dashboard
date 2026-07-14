import {
	infiniteQueryOptions,
	keepPreviousData,
	queryOptions,
} from "@tanstack/react-query";
import { fetchInstructorDashboardCourses } from "#/features/instructor/courses/services";
import type {
	CursorStatusPaginationParams,
	StatusPaginationParams,
} from "#/types";
import { enrollmentsKeys, transactionsKeys } from "./constants";
import {
	type EnrollmentsPageParams,
	fetchInstructorTransactions,
	getCourseEnrollments,
	getInstructorDashboardEnrollments,
} from "./services";

export const getCourseEnrollmentsOptions = (
	courseId: string,
	params?: CursorStatusPaginationParams,
) =>
	queryOptions({
		queryKey: enrollmentsKeys.listsByCourse(courseId, params),
		queryFn: () => getCourseEnrollments(courseId, params),
	});

export const getInstructorEnrollmentsPageOptions = (
	params?: EnrollmentsPageParams,
) =>
	queryOptions({
		queryKey: enrollmentsKeys.dashboard(params as Record<string, unknown>),
		queryFn: () => getInstructorDashboardEnrollments(params),
		placeholderData: keepPreviousData,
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
