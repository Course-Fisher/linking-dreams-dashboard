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
	fetchInstructorDashboardCourses,
} from "./services";

export const getCoursesOptions = (
	isAdmin: boolean,
	params?: SearchPaginationParams & { isPublished?: boolean },
) =>
	infiniteQueryOptions({
		queryKey: [
			...coursesKeys.lists(params as Record<string, unknown>),
			isAdmin ? "admin" : "instructor",
		] as const,
		queryFn: ({ pageParam }) =>
			fetchCourses(isAdmin, { ...params, page: pageParam as number }),
		initialPageParam: 1,
		getNextPageParam: (lastPage, allPages) =>
			lastPage.hasMore ? allPages.length + 1 : undefined,
		staleTime: 5 * 60 * 1000,
	});

export const getCourseOptions = (isAdmin: boolean, id: string) =>
	queryOptions({
		queryKey: [
			...coursesKeys.detail(id),
			isAdmin ? "admin" : "instructor",
		] as const,
		queryFn: () => fetchCourse(isAdmin, id),
		staleTime: 5 * 60 * 1000,
	});

export const getAdminDashboardCoursesOptions = (
	params?: CursorSearchPaginationParams & { isPublished?: boolean },
) =>
	queryOptions({
		queryKey: coursesKeys.dashboardAdmin(params),
		queryFn: () => fetchAdminDashboardCourses(params),
		staleTime: 5 * 60 * 1000,
	});

export const getInstructorDashboardCoursesOptions = (
	params?: CursorSearchPaginationParams & { isPublished?: boolean },
) =>
	queryOptions({
		queryKey: coursesKeys.dashboardInstructor(params),
		queryFn: () => fetchInstructorDashboardCourses(params),
		staleTime: 5 * 60 * 1000,
	});
