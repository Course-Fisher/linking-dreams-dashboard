import {
	infiniteQueryOptions,
	keepPreviousData,
	queryOptions,
} from "@tanstack/react-query";
import type {
	CursorPaginationParams,
	CursorSearchPaginationParams,
	SearchPaginationParams,
} from "#/types";
import {
	announcementsKeys,
	coursesKeys,
	lessonsKeys,
	resourcesKeys,
	reviewsKeys,
	sectionsKeys,
	wishlistsKeys,
} from "./constants";
import {
	type CourseListParams,
	fetchAdminDashboardCourses,
	fetchCourse,
	fetchCourseAnnouncements,
	fetchCourseReviews,
	fetchCourses,
	fetchCourseWishlists,
	fetchLessons,
	fetchResources,
	fetchSection,
	fetchSectionAnnouncements,
	fetchSectionResources,
	fetchSections,
	fetchStudentResources,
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

/** Page-based variant of `getCoursesOptions` for the courses data table. */
export const getCoursesPageOptions = (params?: CourseListParams) =>
	queryOptions({
		queryKey: coursesKeys.lists(params as Record<string, unknown>),
		queryFn: () => fetchCourses(params),
		placeholderData: keepPreviousData,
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

export const getSectionsOptions = (
	courseId: string,
	params?: CursorSearchPaginationParams,
) =>
	queryOptions({
		queryKey: sectionsKeys.lists(courseId, params),
		queryFn: () => fetchSections(courseId, params),
	});

export const getSectionOptions = (courseId: string, id: string) =>
	queryOptions({
		queryKey: sectionsKeys.detail(courseId, id),
		queryFn: () => fetchSection(courseId, id),
	});

export const getLessonsOptions = (
	sectionId: string,
	params?: CursorSearchPaginationParams,
) =>
	queryOptions({
		queryKey: lessonsKeys.lists(sectionId, params),
		queryFn: () => fetchLessons(sectionId, params),
	});

export const getResourcesOptions = (
	courseId: string,
	params?: CursorPaginationParams,
) =>
	queryOptions({
		queryKey: resourcesKeys.lists(courseId, params),
		queryFn: () => fetchResources(courseId, params),
	});

export const getSectionResourcesOptions = (
	sectionId: string,
	params?: CursorPaginationParams,
) =>
	queryOptions({
		queryKey: resourcesKeys.sectionLists(sectionId, params),
		queryFn: () => fetchSectionResources(sectionId, params),
	});

export const getStudentResourcesOptions = (
	studentId: string,
	courseId: string,
	params?: CursorPaginationParams,
) =>
	queryOptions({
		queryKey: resourcesKeys.studentLists(studentId, { courseId, ...params }),
		queryFn: () => fetchStudentResources(studentId, courseId, params),
	});

// The course-students picker list lives in the shared slice. Re-exported for
// admin callers (parity with the instructor slice).
export { getCourseStudentsOptions } from "#/features/shared/courses/queries";

export const getCourseAnnouncementsOptions = (
	courseId: string,
	params?: CursorPaginationParams,
) =>
	queryOptions({
		queryKey: announcementsKeys.listsByCourse(courseId, params),
		queryFn: () => fetchCourseAnnouncements(courseId, params),
	});

export const getSectionAnnouncementsOptions = (
	sectionId: string,
	params?: CursorPaginationParams,
) =>
	queryOptions({
		queryKey: announcementsKeys.sectionLists(sectionId, params),
		queryFn: () => fetchSectionAnnouncements(sectionId, params),
	});

export const getCourseReviewsOptions = (
	courseId: string,
	params?: {
		cursor?: string;
		limit?: number;
		rating?: number;
		isPublished?: boolean;
	},
) =>
	queryOptions({
		queryKey: reviewsKeys.listsByCourse(courseId, params),
		queryFn: () => fetchCourseReviews(courseId, params),
	});

export const getCourseWishlistsOptions = (
	courseId: string,
	params?: CursorPaginationParams,
) =>
	queryOptions({
		queryKey: wishlistsKeys.listsByCourse(courseId, params),
		queryFn: () => fetchCourseWishlists(courseId, params),
	});
