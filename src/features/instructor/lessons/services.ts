import type { CursorSearchPaginationParams, IPaginatedResponse } from "#/types";
import { axiosInstance } from "#/lib/api-client";
import type { ICreateLessonPayload, IUpdateLessonPayload } from "./schema";
import type { ILesson } from "./types";

const lessonsPath = (sectionId: string) =>
	`/instructor/sections/${sectionId}/lessons`;

export async function fetchLessons(
	sectionId: string,
	params?: CursorSearchPaginationParams,
) {
	const { data } = await axiosInstance.get<IPaginatedResponse<ILesson>>(
		lessonsPath(sectionId),
		{ params },
	);
	return data;
}

export async function createLesson(
	sectionId: string,
	data: ICreateLessonPayload,
) {
	const response = await axiosInstance.post<ILesson>(
		lessonsPath(sectionId),
		data,
	);
	return response.data;
}

export async function updateLesson(
	sectionId: string,
	id: string,
	data: IUpdateLessonPayload,
) {
	const response = await axiosInstance.patch<ILesson>(
		`${lessonsPath(sectionId)}/${id}`,
		data,
	);
	return response.data;
}

export async function deleteLesson(sectionId: string, id: string) {
	await axiosInstance.delete(`${lessonsPath(sectionId)}/${id}`);
}

export async function reorderLessons(
	sectionId: string,
	orders: { id: number; order: number }[],
) {
	const response = await axiosInstance.patch<{ success: boolean }>(
		`${lessonsPath(sectionId)}/reorder`,
		{ orders },
	);
	return response.data;
}
