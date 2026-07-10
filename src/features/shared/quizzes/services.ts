import { axiosInstance } from "#/lib/api-client";
import type { ICreateQuizPayload, IUpdateQuizPayload } from "./schema";
import type { IQuiz, IQuizListItem } from "./types";

export type QuizListParams = {
	sectionId?: number;
};

export async function getCourseQuizzes(
	courseId: string,
	params?: QuizListParams,
) {
	const { data } = await axiosInstance.get<IQuizListItem[]>(
		`/courses/${courseId}/quizzes`,
		{ params },
	);
	return data;
}

export async function getQuiz(id: string) {
	const { data } = await axiosInstance.get<IQuiz>(`/quizzes/${id}`);
	return data;
}

export async function createQuiz(
	courseId: string,
	payload: ICreateQuizPayload,
) {
	const { data } = await axiosInstance.post<{ id: number; message: string }>(
		`/courses/${courseId}/quizzes`,
		payload,
	);
	return data;
}

export async function updateQuiz(id: string, payload: IUpdateQuizPayload) {
	const { data } = await axiosInstance.patch<{ id: number; message: string }>(
		`/quizzes/${id}`,
		payload,
	);
	return data;
}

export async function deleteQuiz(id: string) {
	const { data } = await axiosInstance.delete<{ message: string }>(
		`/quizzes/${id}`,
	);
	return data;
}
