import { infiniteQueryOptions, queryOptions } from "@tanstack/react-query";
import type { CursorStatusPaginationParams } from "#/types";
import { enrollmentsKeys } from "./constants";
import {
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
