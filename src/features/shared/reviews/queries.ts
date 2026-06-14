import { queryOptions } from "@tanstack/react-query";
import { reviewsKeys } from "#/features/shared/reviews/constants";
import { fetchCourseReviews } from "#/features/shared/reviews/services";

export const getCourseReviewsOptions = (
	courseId: string,
	params?: {
		cursor?: string;
		limit?: number;
		rating?: number;
		isPublished?: boolean;
	},
) => {
	return queryOptions({
		queryKey: reviewsKeys.listsByCourse(courseId, params),
		queryFn: () => fetchCourseReviews(courseId, params),
	});
};
