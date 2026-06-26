import { queryOptions } from "@tanstack/react-query";
import type { CursorPaginationParams } from "#/types";
import { wishlistsKeys } from "./constants";
import { fetchCourseWishlists } from "./services";

export const getCourseWishlistsOptions = (
	courseId: string,
	params?: CursorPaginationParams,
) =>
	queryOptions({
		queryKey: wishlistsKeys.listsByCourse(courseId, params),
		queryFn: () => fetchCourseWishlists(courseId, params),
	});
