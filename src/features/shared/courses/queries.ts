import { infiniteQueryOptions, queryOptions } from "@tanstack/react-query";
import { coursesKeys } from "./constants";
import {
  fetchAdminDashboardCourses,
  fetchCourse,
  fetchCourses,
  fetchInstructorDashboardCourses,
} from "./services";

export const getCoursesOptions = (params?: {
  limit?: number;
  search?: string;
  isPublished?: boolean;
}) =>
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

export const getAdminDashboardCoursesOptions = (params?: {
  cursor?: string;
  limit?: number;
  search?: string;
  isPublished?: boolean;
}) =>
  queryOptions({
    queryKey: coursesKeys.dashboardAdmin(params),
    queryFn: () => fetchAdminDashboardCourses(params),
    staleTime: 5 * 60 * 1000,
  });

export const getInstructorDashboardCoursesOptions = (params?: {
  cursor?: string;
  limit?: number;
  search?: string;
  isPublished?: boolean;
}) =>
  queryOptions({
    queryKey: coursesKeys.dashboardInstructor(params),
    queryFn: () => fetchInstructorDashboardCourses(params),
    staleTime: 5 * 60 * 1000,
  });
