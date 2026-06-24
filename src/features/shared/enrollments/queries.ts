import { infiniteQueryOptions, queryOptions } from "@tanstack/react-query";
import type { CursorStatusPaginationParams } from "#/types";
import { enrollmentsKeys } from "./constants";
import {
	getAdminDashboardEnrollments,
	getCourseEnrollments,
	getInstructorDashboardEnrollments,
} from "./services";

export const getCourseEnrollmentsOptions = (
	isAdmin: boolean,
	courseId: string,
	params?: CursorStatusPaginationParams,
) => {
	return queryOptions({
		queryKey: [
			...enrollmentsKeys.listsByCourse(courseId, params),
			isAdmin ? "admin" : "instructor",
		] as const,
		queryFn: () => getCourseEnrollments(isAdmin, courseId, params),
	});
};

export const getEnrollmentsInfiniteOptions = (
	isAdmin: boolean,
	params?: { status?: string },
) =>
	infiniteQueryOptions({
		queryKey: [
			...enrollmentsKeys.all,
			"dashboard",
			isAdmin ? "admin" : "instructor",
			params,
		] as const,
		queryFn: ({ pageParam }) =>
			(isAdmin
				? getAdminDashboardEnrollments
				: getInstructorDashboardEnrollments)({ ...params, page: pageParam }),
		initialPageParam: 1,
		getNextPageParam: (lastPage) =>
			lastPage.hasMore ? lastPage.page + 1 : undefined,
	});
