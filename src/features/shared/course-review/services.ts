import { axiosInstance } from "#/lib/api-client";
import type {
	IPostFeedbackPayload,
	IProposeSplitPayload,
	IRespondSplitPayload,
	IReviewEvent,
} from "./types";

export type ReviewRole = "admin" | "instructor";

const basePath = (role: ReviewRole, courseId: string) =>
	`/${role}/courses/${courseId}`;

export const fetchReviewThread = async (role: ReviewRole, courseId: string) => {
	const { data } = await axiosInstance.get<IReviewEvent[]>(
		`${basePath(role, courseId)}/review-events`,
	);
	return data;
};

export const submitForReview = async (courseId: string) => {
	const { data } = await axiosInstance.post<{ message: string }>(
		`/instructor/courses/${courseId}/submit-for-review`,
	);
	return data;
};

export const publishCourse = async (courseId: string) => {
	const { data } = await axiosInstance.post(
		`/admin/courses/${courseId}/publish`,
	);
	return data;
};

export const requestChanges = async (
	courseId: string,
	payload: IPostFeedbackPayload,
) => {
	const { data } = await axiosInstance.post<{ message: string }>(
		`/admin/courses/${courseId}/request-changes`,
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
		`${basePath(role, courseId)}/review-events/feedback`,
		payload,
	);
	return data;
};

export const proposeSplitOffer = async (
	role: ReviewRole,
	courseId: string,
	payload: IProposeSplitPayload,
) => {
	const { data } = await axiosInstance.post<IReviewEvent>(
		`${basePath(role, courseId)}/review-events/split-offers`,
		payload,
	);
	return data;
};

export const respondSplitOffer = async (
	role: ReviewRole,
	courseId: string,
	offerId: number,
	payload: IRespondSplitPayload,
) => {
	const { data } = await axiosInstance.patch<IReviewEvent>(
		`${basePath(role, courseId)}/review-events/split-offers/${offerId}`,
		payload,
	);
	return data;
};
