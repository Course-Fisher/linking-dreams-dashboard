import { infiniteQueryOptions, queryOptions } from "@tanstack/react-query";
import type {
	CursorSearchPaginationParams,
	SearchPaginationParams,
} from "#/types";
import { coursesKeys } from "./constants";
import {
	fetchAdminDashboardCourses,
	fetchCourse,
	fetchCourses,
} from "./services";

export const getCoursesOptions = (
	params?: SearchPaginationParams & { isPublished?: boolean },
) =>
	infiniteQueryOptions({
		queryKey: coursesKeys.lists(params as Record<string, unknown>),
		queryFn: ({ pageParam }) =>
			fetchCourses({ ...params, page: pageParam as number }),
		initialPageParam: 1,
		getNextPageParam: (lastPage, allPages) =>
			lastPage.hasMore ? allPages.length + 1 : undefined,
		staleTime: 5 * 60 * 1000,
	});

export const getCourseOptions = (id: string) =>
	queryOptions({
		queryKey: coursesKeys.detail(id),
		queryFn: () => fetchCourse(id),
		staleTime: 5 * 60 * 1000,
	});

export const getAdminDashboardCoursesOptions = (
	params?: CursorSearchPaginationParams & { isPublished?: boolean },
) =>
	queryOptions({
		queryKey: coursesKeys.dashboard(params as Record<string, unknown>),
		queryFn: () => fetchAdminDashboardCourses(params),
		staleTime: 5 * 60 * 1000,
	});
