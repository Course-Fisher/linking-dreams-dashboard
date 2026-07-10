import type { IPagedResponse } from "#/features/shared/enrollments/types";
import { axiosInstance } from "#/lib/api-client";
import type { IQaAnswer, IQaQuestion, IQaQuestionListItem } from "./types";

export type QaListParams = {
	page?: number;
	limit?: number;
	sectionId?: number;
};

export async function getCourseQuestions(
	courseId: string,
	params?: QaListParams,
) {
	const { data } = await axiosInstance.get<IPagedResponse<IQaQuestionListItem>>(
		`/courses/${courseId}/questions`,
		{ params },
	);
	return data;
}

export async function getQuestion(id: string) {
	const { data } = await axiosInstance.get<IQaQuestion>(`/questions/${id}`);
	return data;
}

export async function updateQuestion(
	id: string,
	payload: { title?: string; body?: string; isResolved?: boolean },
) {
	const { data } = await axiosInstance.patch<IQaQuestion>(
		`/questions/${id}`,
		payload,
	);
	return data;
}

export async function deleteQuestion(id: string) {
	const { data } = await axiosInstance.delete<{ message: string }>(
		`/questions/${id}`,
	);
	return data;
}

export async function createAnswer(questionId: string, body: string) {
	const { data } = await axiosInstance.post<IQaAnswer>(
		`/questions/${questionId}/answers`,
		{ body },
	);
	return data;
}

export async function updateAnswer(
	id: string,
	payload: { body?: string; isAccepted?: boolean },
) {
	const { data } = await axiosInstance.patch<IQaAnswer>(
		`/answers/${id}`,
		payload,
	);
	return data;
}

export async function deleteAnswer(id: string) {
	const { data } = await axiosInstance.delete<{ message: string }>(
		`/answers/${id}`,
	);
	return data;
}
