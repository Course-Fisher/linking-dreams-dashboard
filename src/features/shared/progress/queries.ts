import { queryOptions } from "@tanstack/react-query";
import { progressKeys } from "./constants";
import { getCourseProgressOverview } from "./services";

export const getCourseProgressOverviewOptions = (courseId: string) =>
	queryOptions({
		queryKey: progressKeys.overview(courseId),
		queryFn: () => getCourseProgressOverview(courseId),
	});
