import { axiosInstance } from "#/lib/api-client";
import { type Persona, personaPath } from "#/lib/persona";
import type { IPostFeedbackPayload, IReviewEvent } from "./types";

export type ReviewRole = Persona;

const coursePath = (role: ReviewRole, courseId: string) =>
	personaPath(role, `/courses/${courseId}`);

const adminCoursePath = (courseId: string) => coursePath("admin", courseId);

export const fetchReviewThread = async (role: ReviewRole, courseId: string) => {
	const { data } = await axiosInstance.get<IReviewEvent[]>(
		`${coursePath(role, courseId)}/review-events`,
	);
	return data;
};

export const submitForReview = async (role: ReviewRole, courseId: string) => {
	const { data } = await axiosInstance.post<{ message: string }>(
		`${coursePath(role, courseId)}/submit-for-review`,
	);
	return data;
};

export const publishCourse = async (courseId: string) => {
	const { data } = await axiosInstance.post(
		`${adminCoursePath(courseId)}/publish`,
	);
	return data;
};

export const requestChanges = async (
	courseId: string,
	payload: IPostFeedbackPayload,
) => {
	const { data } = await axiosInstance.post<{ message: string }>(
		`${adminCoursePath(courseId)}/request-changes`,
		payload,
	);
	return data;
};

export const rejectCourse = async (
	courseId: string,
	payload: IPostFeedbackPayload,
) => {
	const { data } = await axiosInstance.post<{ message: string }>(
		`${adminCoursePath(courseId)}/reject`,
		payload,
	);
	return data;
};

export const postFeedback = async (
	role: ReviewRole,
	courseId: string,
	payload: IPostFeedbackPayload,
) => {
	const { data } = await axiosInstance.post<IReviewEvent>(
		`${coursePath(role, courseId)}/review-events/feedback`,
		payload,
	);
	return data;
};

export const setSplit = async (courseId: string, percentage: number) => {
	const { data } = await axiosInstance.patch(
		`${adminCoursePath(courseId)}/split`,
		{ percentage },
	);
	return data;
};
