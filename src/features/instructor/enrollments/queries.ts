import { infiniteQueryOptions, queryOptions } from "@tanstack/react-query";
import type {
	CursorStatusPaginationParams,
	StatusPaginationParams,
} from "#/types";
import { enrollmentsKeys, transactionsKeys } from "./constants";
import {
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

export const getEnrollmentsInfiniteOptions = (params?: { status?: string }) =>
	infiniteQueryOptions({
		queryKey: [...enrollmentsKeys.all, "dashboard", params] as const,
		queryFn: ({ pageParam }) =>
			getInstructorDashboardEnrollments({ ...params, page: pageParam }),
		initialPageParam: 1,
		getNextPageParam: (lastPage) =>
			lastPage.hasMore ? lastPage.page + 1 : undefined,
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
