import { axiosInstance } from "#/lib/api-client";
import type { IPostFeedbackPayload, IReviewEvent } from "./types";

export type ReviewRole = "admin" | "instructor";

const basePath = (courseId: string) => `/courses/${courseId}`;

export const fetchReviewThread = async (courseId: string) => {
	const { data } = await axiosInstance.get<IReviewEvent[]>(
		`${basePath(courseId)}/review-events`,
	);
	return data;
};

export const submitForReview = async (courseId: string) => {
	const { data } = await axiosInstance.post<{ message: string }>(
		`${basePath(courseId)}/submit-for-review`,
	);
	return data;
};

export const publishCourse = async (courseId: string) => {
	const { data } = await axiosInstance.post(`${basePath(courseId)}/publish`);
	return data;
};

export const requestChanges = async (
	courseId: string,
	payload: IPostFeedbackPayload,
) => {
	const { data } = await axiosInstance.post<{ message: string }>(
		`${basePath(courseId)}/request-changes`,
		payload,
	);
	return data;
};

export const rejectCourse = async (
	courseId: string,
	payload: IPostFeedbackPayload,
) => {
	const { data } = await axiosInstance.post<{ message: string }>(
		`${basePath(courseId)}/reject`,
		payload,
	);
	return data;
};

export const postFeedback = async (
	courseId: string,
	payload: IPostFeedbackPayload,
) => {
	const { data } = await axiosInstance.post<IReviewEvent>(
		`${basePath(courseId)}/review-events/feedback`,
		payload,
	);
	return data;
};

export const setSplit = async (courseId: string, percentage: number) => {
	const { data } = await axiosInstance.patch(`${basePath(courseId)}/split`, {
		percentage,
	});
	return data;
};
