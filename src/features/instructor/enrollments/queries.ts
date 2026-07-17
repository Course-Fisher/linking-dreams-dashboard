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

// Server-paginated + sortable roster (GET /dashboard/enrollments →
// findAllForInstructor, which honours status/courseId/sortBy/sortOrder/page).
// Drives the instructor `ServerDataTable`, mirroring the admin listing.
export const getInstructorEnrollmentsPageOptions = (
	params?: EnrollmentsPageParams,
) =>
	queryOptions({
		queryKey: enrollmentsKeys.dashboard(params as Record<string, unknown>),
		queryFn: () => getInstructorDashboardEnrollments(params),
		placeholderData: keepPreviousData,
	});

// Course filter options for the enrollments table — the instructor's own
// courses (GET /dashboard/courses → findAllForInstructor), mapped to
// combobox {label,value}. Mirrors the admin course filter.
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
