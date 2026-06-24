import { queryOptions } from "@tanstack/react-query";
import type { CursorPaginationParams } from "#/types";
import { announcementsKeys } from "./constants";
import { fetchCourseAnnouncements } from "./services";

export const getCourseAnnouncementsOptions = (
	isAdmin: boolean,
	courseId: string,
	params?: CursorPaginationParams,
) => {
	return queryOptions({
		queryKey: [
			...announcementsKeys.listsByCourse(courseId, params),
			isAdmin ? "admin" : "instructor",
		] as const,
		queryFn: () => fetchCourseAnnouncements(isAdmin, courseId, params),
	});
};
