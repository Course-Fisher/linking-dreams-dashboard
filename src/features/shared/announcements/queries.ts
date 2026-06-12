import { queryOptions } from "@tanstack/react-query";
import { announcementsKeys } from "./constants";
import { fetchCourseAnnouncements } from "./services";

export const getCourseAnnouncementsOptions = (
	courseId: string,
	params?: { cursor?: string; limit?: number },
) => {
	return queryOptions({
		queryKey: announcementsKeys.listsByCourse(courseId, params),
		queryFn: () => fetchCourseAnnouncements(courseId, params),
	});
};
