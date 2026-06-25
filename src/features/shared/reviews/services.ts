import type { IReview } from "#/features/shared/reviews/types";
import type { IPaginatedResponse } from "#/types";
import { axiosInstance } from "@/lib/api-client";

const reviewsPath = (isAdmin: boolean, courseId: string) =>
	`/${isAdmin ? "admin" : "instructor"}/courses/${courseId}/reviews`;

export async function fetchCourseReviews(
	isAdmin: boolean,
	courseId: string,
	params?: {
		cursor?: string;
		limit?: number;
		rating?: number;
		isPublished?: boolean;
	},
) {
	const { data } = await axiosInstance.get<IPaginatedResponse<IReview>>(
		reviewsPath(isAdmin, courseId),
		{ params },
	);
	return data;
}

export async function updateReview(
	isAdmin: boolean,
	courseId: string,
	id: string,
	data: { isPublished: boolean },
) {
	const response = await axiosInstance.patch<{ message: string }>(
		`${reviewsPath(isAdmin, courseId)}/${id}`,
		data,
	);
	return response.data;
}

export async function deleteReview(
	isAdmin: boolean,
	courseId: string,
	id: string,
) {
	const res = await axiosInstance.delete<{ message: string }>(
		`${reviewsPath(isAdmin, courseId)}/${id}`,
	);
	return res.data;
}
