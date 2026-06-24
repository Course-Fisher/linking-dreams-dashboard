import { queryOptions } from "@tanstack/react-query";
import type { CursorPaginationParams } from "#/types";
import { wishlistsKeys } from "./constants";
import { fetchCourseWishlists } from "./services";

export const getCourseWishlistsOptions = (
	isAdmin: boolean,
	courseId: string,
	params?: CursorPaginationParams,
) => {
	return queryOptions({
		queryKey: [
			...wishlistsKeys.listsByCourse(courseId, params),
			isAdmin ? "admin" : "instructor",
		] as const,
		queryFn: () => fetchCourseWishlists(isAdmin, courseId, params),
	});
};
