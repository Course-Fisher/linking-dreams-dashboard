import type { CursorSearchPaginationParams, IPaginatedResponse } from "#/types";
import { axiosInstance } from "#/lib/api-client";
import type { ICreateSectionPayload, IUpdateSectionPayload } from "./schema";
import type { ISection } from "./types";

const sectionsPath = (courseId: string) =>
	`/instructor/courses/${courseId}/sections`;

export async function fetchSections(
	courseId: string,
	params?: CursorSearchPaginationParams,
) {
	const { data } = await axiosInstance.get<IPaginatedResponse<ISection>>(
		sectionsPath(courseId),
		{ params },
	);
	return data;
}

export async function createSection(
	courseId: string,
	data: ICreateSectionPayload,
) {
	const response = await axiosInstance.post<ISection>(
		sectionsPath(courseId),
		data,
	);
	return response.data;
}

export async function updateSection(
	courseId: string,
	id: string,
	data: IUpdateSectionPayload,
) {
	const response = await axiosInstance.patch<ISection>(
		`${sectionsPath(courseId)}/${id}`,
		data,
	);
	return response.data;
}

export async function deleteSection(courseId: string, id: string) {
	await axiosInstance.delete(`${sectionsPath(courseId)}/${id}`);
}

export async function reorderSections(
	courseId: string,
	orders: { id: number; order: number }[],
) {
	const response = await axiosInstance.patch<{ success: boolean }>(
		`${sectionsPath(courseId)}/reorder`,
		{ orders },
	);
	return response.data;
}
