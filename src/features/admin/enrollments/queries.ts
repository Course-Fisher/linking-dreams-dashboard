import {
	infiniteQueryOptions,
	keepPreviousData,
	queryOptions,
} from "@tanstack/react-query";
import { fetchCourses } from "#/features/admin/courses/services";
import type {
	CursorStatusPaginationParams,
	StatusPaginationParams,
} from "#/types";
import { enrollmentsKeys, transactionsKeys } from "./constants";
import {
	type EnrollmentsPageParams,
	fetchAdminTransactions,
	getAdminDashboardEnrollments,
	getCourseEnrollments,
} from "./services";

export const getCourseEnrollmentsOptions = (
	courseId: string,
	params?: CursorStatusPaginationParams,
) =>
	queryOptions({
		queryKey: enrollmentsKeys.listsByCourse(courseId, params),
		queryFn: () => getCourseEnrollments(courseId, params),
	});

export const getAdminEnrollmentsPageOptions = (params: EnrollmentsPageParams) =>
	queryOptions({
		queryKey: enrollmentsKeys.dashboard(params as Record<string, unknown>),
		queryFn: () => getAdminDashboardEnrollments(params),
		placeholderData: keepPreviousData,
	});

export const getEnrollmentCourseOptions = () =>
	queryOptions({
		queryKey: [...enrollmentsKeys.all, "course-options"] as const,
		queryFn: () => fetchCourses({ limit: 100 }),
		select: (page) =>
			page.data.map((course) => ({
				label: course.title,
				value: String(course.id),
			})),
	});

export const getAdminTransactionsOptions = (params?: StatusPaginationParams) =>
	infiniteQueryOptions({
		queryKey: transactionsKeys.lists(params as Record<string, unknown>),
		queryFn: ({ pageParam }) =>
			fetchAdminTransactions({ pageParam: pageParam as number, params }),
		initialPageParam: 1,
		getNextPageParam: (lastPage, allPages) =>
			lastPage.hasMore ? allPages.length + 1 : undefined,
	});
