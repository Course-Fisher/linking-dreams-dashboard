import { axiosInstance } from "@/lib/api-client";
import type { IPaginatedResponse } from "#/types";
import type { IWishlist } from "./types";

export const fetchCourseWishlists = async (
	courseId: string,
	params?: { cursor?: string; limit?: number },
) => {
	const { data } = await axiosInstance.get<IPaginatedResponse<IWishlist>>(
		`/courses/${courseId}/wishlists`,
		{ params },
	);
	return data;
};
