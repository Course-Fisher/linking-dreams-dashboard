import type { IReview } from "#/features/shared/reviews/types";
import type { IPaginatedResponse } from "#/types";
import { axiosInstance } from "@/lib/api-client";

export async function fetchCourseReviews(
	courseId: string,
	params?: {
		cursor?: string;
		limit?: number;
		rating?: number;
		isPublished?: boolean;
	},
) {
	const { data } = await axiosInstance.get<IPaginatedResponse<IReview>>(
		`/courses/${courseId}/reviews`,
		{ params },
	);
	return data;
}

export async function updateReview(
	courseId: string,
	id: string,
	data: { isPublished: boolean },
) {
	const response = await axiosInstance.patch<{ message: string }>(
		`/courses/${courseId}/reviews/${id}`,
		data,
	);
	return response.data;
}

export async function deleteReview(courseId: string, id: string) {
	const res = await axiosInstance.delete<{ message: string }>(
		`/courses/${courseId}/reviews/${id}`,
	);
	return res.data;
}
