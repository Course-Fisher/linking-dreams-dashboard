import type { IReview } from "./types";
import type { IPaginatedResponse } from "#/types";
import { axiosInstance } from "#/lib/api-client";

const reviewsPath = (courseId: string) =>
	`/instructor/courses/${courseId}/reviews`;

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
		reviewsPath(courseId),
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
		`${reviewsPath(courseId)}/${id}`,
		data,
	);
	return response.data;
}

export async function deleteReview(courseId: string, id: string) {
	const res = await axiosInstance.delete<{ message: string }>(
		`${reviewsPath(courseId)}/${id}`,
	);
	return res.data;
}
