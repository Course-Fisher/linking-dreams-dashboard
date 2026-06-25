import type { CursorSearchPaginationParams, IPaginatedResponse } from "#/types";
import { axiosInstance } from "@/lib/api-client";
import type { ICreateSectionPayload, IUpdateSectionPayload } from "./schema";
import type { ISection } from "./types";

const sectionsPath = (isAdmin: boolean, courseId: string) =>
	`/${isAdmin ? "admin" : "instructor"}/courses/${courseId}/sections`;

export async function fetchSections(
	isAdmin: boolean,
	courseId: string,
	params?: CursorSearchPaginationParams,
) {
	const { data } = await axiosInstance.get<IPaginatedResponse<ISection>>(
		sectionsPath(isAdmin, courseId),
		{ params },
	);
	return data;
}

export async function createSection(
	isAdmin: boolean,
	courseId: string,
	data: ICreateSectionPayload,
) {
	const response = await axiosInstance.post<ISection>(
		sectionsPath(isAdmin, courseId),
		data,
	);
	return response.data;
}

export async function updateSection(
	isAdmin: boolean,
	courseId: string,
	id: string,
	data: IUpdateSectionPayload,
) {
	const response = await axiosInstance.patch<ISection>(
		`${sectionsPath(isAdmin, courseId)}/${id}`,
		data,
	);
	return response.data;
}

export async function deleteSection(
	isAdmin: boolean,
	courseId: string,
	id: string,
) {
	await axiosInstance.delete(`${sectionsPath(isAdmin, courseId)}/${id}`);
}

export async function reorderSections(
	isAdmin: boolean,
	courseId: string,
	orders: { id: number; order: number }[],
) {
	const response = await axiosInstance.patch<{ success: boolean }>(
		`${sectionsPath(isAdmin, courseId)}/reorder`,
		{ orders },
	);
	return response.data;
}
