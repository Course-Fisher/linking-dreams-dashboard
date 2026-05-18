import { queryOptions } from "@tanstack/react-query";
import type {
	IStudent,
	IWishlist,
} from "#/features/common/types";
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
	cursor?: string;
	limit?: number;
	search?: string;
}) => {
	return queryOptions({
		queryKey: instructorStudentsKeys.lists(params),
		queryFn: async () => {
			const { data } = await axiosInstance.get<IPaginatedResponse<IStudent>>(
				"/students",
				{ params },
			);
			return data;
		},
	});
};

export const getInstructorWishlistsOptions = (params?: {
	cursor?: string;
	limit?: number;
}) => {
	return queryOptions({
		queryKey: instructorStudentsKeys.wishlists(params),
		queryFn: async () => {
			const { data } = await axiosInstance.get<IPaginatedResponse<IWishlist>>(
				"/students/-/wishlists",
				{ params },
			);
			return data;
		},
	});
};

