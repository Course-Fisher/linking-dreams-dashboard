import type { CursorPaginationParams, IPaginatedResponse } from "#/types";
import { axiosInstance } from "@/lib/api-client";
import type { IWishlist } from "./types";

export const fetchCourseWishlists = async (
	isAdmin: boolean,
	courseId: string,
	params?: CursorPaginationParams,
) => {
	const { data } = await axiosInstance.get<IPaginatedResponse<IWishlist>>(
		`/${isAdmin ? "admin" : "instructor"}/courses/${courseId}/wishlists`,
		{ params },
	);
	return data;
};
