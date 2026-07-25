import {
	infiniteQueryOptions,
	keepPreviousData,
	queryOptions,
} from "@tanstack/react-query";
import { fetchCourses } from "#/features/admin/courses/services";
import type { StatusPaginationParams } from "#/types";
import { enrollmentsKeys, transactionsKeys } from "./constants";
import {
	type EnrollmentsPageParams,
	fetchAdminTransactions,
	fetchEnrollment,
	fetchEnrollmentTimeline,
	getAdminDashboardEnrollments,
} from "./services";

export const getAdminEnrollmentsPageOptions = (params: EnrollmentsPageParams) =>
	queryOptions({
		queryKey: enrollmentsKeys.dashboard(params as Record<string, unknown>),
		queryFn: () => getAdminDashboardEnrollments(params),
		placeholderData: keepPreviousData,
	});

const enrollmentCourseListOptions = () =>
	queryOptions({
		queryKey: [...enrollmentsKeys.all, "course-options"] as const,
		queryFn: () => fetchCourses({ limit: 100 }),
	});

export const getEnrollmentCourseOptions = () => ({
	...enrollmentCourseListOptions(),
	select: (page: Awaited<ReturnType<typeof fetchCourses>>) =>
		page.data.map((course) => ({
			label: course.title,
			value: String(course.id),
		})),
});

export const getEnrollmentInstructorOptions = () => ({
	...enrollmentCourseListOptions(),
	select: (page: Awaited<ReturnType<typeof fetchCourses>>) => {
		const byId = new Map(
			page.data.flatMap((course) =>
				course.teacher
					? [
							[
								course.teacher.id,
								{ label: course.teacher.name, value: course.teacher.id },
							] as const,
						]
					: [],
			),
		);
		return [...byId.values()].sort((a, b) => a.label.localeCompare(b.label));
	},
});

export const getEnrollmentOptions = (id: string) =>
	queryOptions({
		queryKey: enrollmentsKeys.detail(id),
		queryFn: () => fetchEnrollment(id),
	});

export const getEnrollmentTimelineOptions = (id: string) =>
	queryOptions({
		queryKey: enrollmentsKeys.timeline(id),
		queryFn: () => fetchEnrollmentTimeline(id),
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
