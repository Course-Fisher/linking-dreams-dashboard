import { queryOptions } from "@tanstack/react-query";
import { courseReviewKeys } from "./constants";
import { fetchReviewThread, type ReviewRole } from "./services";

export const getReviewThreadOptions = (role: ReviewRole, courseId: string) =>
	queryOptions({
		queryKey: courseReviewKeys.thread(courseId),
		queryFn: () => fetchReviewThread(role, courseId),
	});
