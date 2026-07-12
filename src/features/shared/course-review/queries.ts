import { queryOptions } from "@tanstack/react-query";
import { courseReviewKeys } from "./constants";
import { fetchReviewThread } from "./services";

export const getReviewThreadOptions = (courseId: string) =>
	queryOptions({
		queryKey: courseReviewKeys.thread(courseId),
		queryFn: () => fetchReviewThread(courseId),
	});
