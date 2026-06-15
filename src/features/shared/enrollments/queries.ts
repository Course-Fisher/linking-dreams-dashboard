import type { CursorStatusPaginationParams } from "#/types";
import { queryOptions } from "@tanstack/react-query";
import { enrollmentsKeys } from "./constants";
import {
	getCourseEnrollments,
	getAdminDashboardEnrollments,
	getInstructorDashboardEnrollments,
} from "./services";

export const getCourseEnrollmentsOptions = (
	courseId: string,
	params?: CursorStatusPaginationParams,
) => {
	return queryOptions({
		queryKey: enrollmentsKeys.listsByCourse(courseId, params),
		queryFn: () => getCourseEnrollments(courseId, params),
	});
};

export const getAdminDashboardEnrollmentsOptions = (params?: CursorStatusPaginationParams) => {
	return queryOptions({
		queryKey: enrollmentsKeys.dashboardAdmin(params),
		queryFn: () => getAdminDashboardEnrollments(params),
	});
};

export const getInstructorDashboardEnrollmentsOptions = (params?: CursorStatusPaginationParams) => {
	return queryOptions({
		queryKey: enrollmentsKeys.dashboardInstructor(params),
		queryFn: () => getInstructorDashboardEnrollments(params),
	});
};
