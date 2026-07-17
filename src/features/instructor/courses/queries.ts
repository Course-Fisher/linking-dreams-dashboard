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
	fetchCourse,
	fetchCourseAnnouncements,
	fetchCourseReviews,
	fetchCourseStudents,
	fetchCourses,
	fetchCourseWishlists,
	fetchInstructorDashboardCourses,
	fetchLessons,
	fetchResources,
	fetchSection,
	fetchSectionAnnouncements,
	fetchSectionResources,
	fetchSections,
	fetchStudentResources,
	type InstructorCourseListParams,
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

export const getInstructorDashboardCoursesOptions = (
	params?: CursorSearchPaginationParams & { isPublished?: boolean },
) =>
	queryOptions({
		queryKey: coursesKeys.dashboard(params as Record<string, unknown>),
		queryFn: () => fetchInstructorDashboardCourses(params),
		staleTime: 5 * 60 * 1000,
	});

// Page-based, server-sorted/filtered listing for the instructor courses table
// (their own courses via /dashboard/courses → findAllForInstructor).
export const getInstructorCoursesPageOptions = (
	params?: InstructorCourseListParams,
) =>
	queryOptions({
		queryKey: coursesKeys.dashboard(params as Record<string, unknown>),
		queryFn: () => fetchInstructorDashboardCourses(params),
		placeholderData: keepPreviousData,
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

export const getCourseStudentsOptions = (courseId: string) =>
	queryOptions({
		queryKey: [...coursesKeys.all, "students", courseId] as const,
		queryFn: () => fetchCourseStudents(courseId),
		enabled: courseId.length > 0,
	});

export const getCourseWishlistsOptions = (
	courseId: string,
	params?: CursorPaginationParams,
) =>
	queryOptions({
		queryKey: wishlistsKeys.listsByCourse(courseId, params),
		queryFn: () => fetchCourseWishlists(courseId, params),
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
