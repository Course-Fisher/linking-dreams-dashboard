import { queryOptions } from "@tanstack/react-query";
import { reviewsKeys } from "#/features/shared/reviews/constants";
import { fetchCourseReviews } from "#/features/shared/reviews/services";

export const getCourseReviewsOptions = (
	isAdmin: boolean,
	courseId: string,
	params?: {
		cursor?: string;
		limit?: number;
		rating?: number;
		isPublished?: boolean;
	},
) => {
	return queryOptions({
		queryKey: [
			...reviewsKeys.listsByCourse(courseId, params),
			isAdmin ? "admin" : "instructor",
		] as const,
		queryFn: () => fetchCourseReviews(isAdmin, courseId, params),
	});
};
