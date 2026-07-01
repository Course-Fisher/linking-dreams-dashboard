import { infiniteQueryOptions, queryOptions } from "@tanstack/react-query";
import type {
	CursorPaginationParams,
	CursorSearchPaginationParams,
	SearchPaginationParams,
} from "#/types";
import {
	announcementsKeys,
	categoriesKeys,
	coursesKeys,
	lessonsKeys,
	resourcesKeys,
	reviewsKeys,
	sectionsKeys,
	wishlistsKeys,
} from "./constants";
import {
	fetchCategories,
	fetchCategory,
	fetchCourse,
	fetchCourseAnnouncements,
	fetchCourseReviews,
	fetchCourses,
	fetchCourseWishlists,
	fetchInstructorDashboardCourses,
	fetchLessons,
	fetchResources,
	fetchSections,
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

export const getSectionsOptions = (
	courseId: string,
	params?: CursorSearchPaginationParams,
) =>
	queryOptions({
		queryKey: sectionsKeys.lists(courseId, params),
		queryFn: () => fetchSections(courseId, params),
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

export const getCategoriesOptions = () =>
	queryOptions({
		queryKey: categoriesKeys.lists(),
		queryFn: fetchCategories,
		staleTime: 10 * 60 * 1000,
	});

export const getCategoryOptions = (id: string) =>
	queryOptions({
		queryKey: categoriesKeys.detail(id),
		queryFn: () => fetchCategory(id),
	});

export const getCourseAnnouncementsOptions = (
	courseId: string,
	params?: CursorPaginationParams,
) =>
	queryOptions({
		queryKey: announcementsKeys.listsByCourse(courseId, params),
		queryFn: () => fetchCourseAnnouncements(courseId, params),
	});
