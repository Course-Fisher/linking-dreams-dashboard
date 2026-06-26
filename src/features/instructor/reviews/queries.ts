import { queryOptions } from "@tanstack/react-query";
import { reviewsKeys } from "./constants";
import { fetchCourseReviews } from "./services";

export const getCourseReviewsOptions = (
	courseId: string,
	params?: {
		cursor?: string;
		limit?: number;
		rating?: number;
		isPublished?: boolean;
	},
) =>
	queryOptions({
		queryKey: reviewsKeys.listsByCourse(courseId, params),
		queryFn: () => fetchCourseReviews(courseId, params),
	});
