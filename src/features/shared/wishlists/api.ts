import { queryOptions } from "@tanstack/react-query";
import type { IWishlist } from "#/features/shared/wishlists/types";
import type { IPaginatedResponse } from "#/types";
import { axiosInstance } from "@/lib/api-client";

export const wishlistsKeys = {
	all: ["wishlists"] as const,
	lists: (params?: Record<string, unknown>) =>
		[...wishlistsKeys.all, "list", params] as const,
	listsByCourse: (courseId: string, params?: Record<string, unknown>) =>
		[...wishlistsKeys.all, "list", courseId, params] as const,
};

export const getCourseWishlistsOptions = (
	courseId: string,
	params?: { cursor?: string; limit?: number },
) => {
	return queryOptions({
		queryKey: wishlistsKeys.listsByCourse(courseId, params),
		queryFn: async () => {
			const { data } = await axiosInstance.get<IPaginatedResponse<IWishlist>>(
				`/courses/${courseId}/wishlists`,
				{ params },
			);
			return data;
		},
	});
};
