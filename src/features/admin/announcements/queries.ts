import { queryOptions } from "@tanstack/react-query";
import type { CursorPaginationParams } from "#/types";
import { announcementsKeys } from "./constants";
import { fetchCourseAnnouncements } from "./services";

export const getCourseAnnouncementsOptions = (
	courseId: string,
	params?: CursorPaginationParams,
) =>
	queryOptions({
		queryKey: announcementsKeys.listsByCourse(courseId, params),
		queryFn: () => fetchCourseAnnouncements(courseId, params),
	});
