import type { CursorPaginationParams } from "#/types";
import { queryOptions } from "@tanstack/react-query";
import { announcementsKeys } from "./constants";
import { fetchCourseAnnouncements } from "./services";

export const getCourseAnnouncementsOptions = (
	courseId: string,
	params?: CursorPaginationParams,
) => {
	return queryOptions({
		queryKey: announcementsKeys.listsByCourse(courseId, params),
		queryFn: () => fetchCourseAnnouncements(courseId, params),
	});
};
