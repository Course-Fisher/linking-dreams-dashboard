import { axiosInstance } from "#/lib/api-client";
import type {
	IPostFeedbackPayload,
	IProposeSplitPayload,
	IRespondSplitPayload,
	IReviewEvent,
} from "./types";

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

export const proposeSplitOffer = async (
	courseId: string,
	payload: IProposeSplitPayload,
) => {
	const { data } = await axiosInstance.post<IReviewEvent>(
		`${basePath(courseId)}/review-events/split-offers`,
		payload,
	);
	return data;
};

export const respondSplitOffer = async (
	courseId: string,
	offerId: number,
	payload: IRespondSplitPayload,
) => {
	const { data } = await axiosInstance.patch<IReviewEvent>(
		`${basePath(courseId)}/review-events/split-offers/${offerId}`,
		payload,
	);
	return data;
};
