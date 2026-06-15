import type { CursorPaginationParams } from "#/types";
import { queryOptions } from "@tanstack/react-query";
import { wishlistsKeys } from "./constants";
import { fetchCourseWishlists } from "./services";

export const getCourseWishlistsOptions = (
	courseId: string,
	params?: CursorPaginationParams,
) => {
	return queryOptions({
		queryKey: wishlistsKeys.listsByCourse(courseId, params),
		queryFn: () => fetchCourseWishlists(courseId, params),
	});
};
