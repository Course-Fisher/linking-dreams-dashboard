import { infiniteQueryOptions, queryOptions } from "@tanstack/react-query";
import { instructorStudentsKeys } from "./constants";
import {
	fetchInstructorDashboardStudents,
	fetchInstructorStudents,
	fetchInstructorWishlists,
} from "./services";

export const getInstructorDashboardStudentsOptions = (params?: {
	cursor?: string;
	limit?: number;
	search?: string;
}) => {
	return queryOptions({
		queryKey: instructorStudentsKeys.dashboardList(params),
		queryFn: () => fetchInstructorDashboardStudents(params),
	});
};

export const getInstructorStudentsOptions = (params?: {
	limit?: number;
	search?: string;
}) => {
	return infiniteQueryOptions({
		queryKey: instructorStudentsKeys.lists(params as Record<string, unknown>),
		queryFn: async ({ pageParam }) =>
			fetchInstructorStudents(params, pageParam as number),
		initialPageParam: 1,
		getNextPageParam: (lastPage, allPages) =>
			lastPage.hasMore ? allPages.length + 1 : undefined,
	});
};

export const getInstructorWishlistsOptions = (params?: { limit?: number }) => {
	return infiniteQueryOptions({
		queryKey: instructorStudentsKeys.wishlists(
			params as Record<string, unknown>,
		),
		queryFn: async ({ pageParam }) =>
			fetchInstructorWishlists(params, pageParam as number),
		initialPageParam: 1,
		getNextPageParam: (lastPage, allPages) =>
			lastPage.hasMore ? allPages.length + 1 : undefined,
	});
};
