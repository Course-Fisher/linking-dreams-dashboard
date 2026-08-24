import { axiosInstance } from "#/lib/api-client";
import type { IInstructorReviewEvent } from "./types";

export async function fetchMyReviewThread() {
	const { data } = await axiosInstance.get<IInstructorReviewEvent[]>(
		"/instructor-review/mine",
	);
	return data;
}

export async function postMyReviewMessage(message: string) {
	const { data } = await axiosInstance.post<IInstructorReviewEvent>(
		"/instructor-review/mine/messages",
		{ message },
	);
	return data;
}

export async function resubmitApplication(message?: string) {
	const { data } = await axiosInstance.post<IInstructorReviewEvent>(
		"/instructor-review/mine/resubmit",
		{ message },
	);
	return data;
}

export async function fetchReviewThread(profileId: string) {
	const { data } = await axiosInstance.get<IInstructorReviewEvent[]>(
		`/admin/instructor-review/${profileId}`,
	);
	return data;
}

export async function postReviewMessage(profileId: string, message: string) {
	const { data } = await axiosInstance.post<IInstructorReviewEvent>(
		`/admin/instructor-review/${profileId}/messages`,
		{ message },
	);
	return data;
}
