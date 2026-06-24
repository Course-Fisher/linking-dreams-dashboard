import type { CursorSearchPaginationParams, IPaginatedResponse } from "#/types";
import { axiosInstance } from "@/lib/api-client";
import type { ICreateLessonPayload, IUpdateLessonPayload } from "./schema";
import type { ILesson } from "./types";

const lessonsPath = (isAdmin: boolean, sectionId: string) =>
	`/${isAdmin ? "admin" : "instructor"}/sections/${sectionId}/lessons`;

export async function fetchLessons(
	isAdmin: boolean,
	sectionId: string,
	params?: CursorSearchPaginationParams,
) {
	const { data } = await axiosInstance.get<IPaginatedResponse<ILesson>>(
		lessonsPath(isAdmin, sectionId),
		{ params },
	);
	return data;
}

export async function createLesson(
	isAdmin: boolean,
	sectionId: string,
	data: ICreateLessonPayload,
) {
	const response = await axiosInstance.post<ILesson>(
		lessonsPath(isAdmin, sectionId),
		data,
	);
	return response.data;
}

export async function updateLesson(
	isAdmin: boolean,
	sectionId: string,
	id: string,
	data: IUpdateLessonPayload,
) {
	const response = await axiosInstance.patch<ILesson>(
		`${lessonsPath(isAdmin, sectionId)}/${id}`,
		data,
	);
	return response.data;
}

export async function deleteLesson(
	isAdmin: boolean,
	sectionId: string,
	id: string,
) {
	await axiosInstance.delete(`${lessonsPath(isAdmin, sectionId)}/${id}`);
}

export async function reorderLessons(
	isAdmin: boolean,
	sectionId: string,
	orders: { id: number; order: number }[],
) {
	const response = await axiosInstance.patch<{ success: boolean }>(
		`${lessonsPath(isAdmin, sectionId)}/reorder`,
		{ orders },
	);
	return response.data;
}
