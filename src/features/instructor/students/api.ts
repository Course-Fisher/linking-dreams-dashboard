import { infiniteQueryOptions, queryOptions } from "@tanstack/react-query";
import type { IStudent } from "#/features/shared/students/types.ts";
import type { IWishlist } from "#/features/shared/wishlists/types.ts";
import type { IPaginatedResponse } from "#/types";
import { axiosInstance } from "@/lib/api-client";

export const instructorStudentsKeys = {
	all: ["instructor", "students"] as const,
	lists: (params?: Record<string, unknown>) =>
		[...instructorStudentsKeys.all, "list", params] as const,
	dashboard: () => [...instructorStudentsKeys.all, "dashboard"] as const,
	dashboardList: (params?: Record<string, unknown>) =>
		[...instructorStudentsKeys.dashboard(), "list", params] as const,
	wishlists: (params?: Record<string, unknown>) =>
		[...instructorStudentsKeys.all, "wishlists", params] as const,
};

export const getInstructorDashboardStudentsOptions = (params?: {
	cursor?: string;
	limit?: number;
	search?: string;
}) => {
	return queryOptions({
		queryKey: instructorStudentsKeys.dashboardList(params),
		queryFn: async () => {
			const { data } = await axiosInstance.get<IPaginatedResponse<IStudent>>(
				"/instructor/dashboard/students",
				{ params },
			);
			return data;
		},
	});
};

export const getInstructorStudentsOptions = (params?: {
	limit?: number;
	search?: string;
}) => {
	return infiniteQueryOptions({
		queryKey: instructorStudentsKeys.lists(params as Record<string, unknown>),
		queryFn: async ({ pageParam }) => {
			const { data } = await axiosInstance.get<IPaginatedResponse<IStudent>>(
				"/students",
				{
					params: { ...params, page: pageParam, limit: params?.limit ?? 10 },
				},
			);
			return data;
		},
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
		queryFn: async ({ pageParam }) => {
			const { data } = await axiosInstance.get<IPaginatedResponse<IWishlist>>(
				"/students/-/wishlists",
				{
					params: { ...params, page: pageParam, limit: params?.limit ?? 10 },
				},
			);
			return data;
		},
		initialPageParam: 1,
		getNextPageParam: (lastPage, allPages) =>
			lastPage.hasMore ? allPages.length + 1 : undefined,
	});
};
