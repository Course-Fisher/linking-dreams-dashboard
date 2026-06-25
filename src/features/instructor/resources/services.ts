import type { CursorPaginationParams, IPaginatedResponse } from "#/types";
import { axiosInstance } from "#/lib/api-client";
import type { ICreateResourcePayload, IUpdateResourcePayload } from "./schema";
import type { IResource } from "./types";

export async function fetchResources(
	courseId: string,
	params?: CursorPaginationParams,
) {
	const { data } = await axiosInstance.get<IPaginatedResponse<IResource>>(
		`/instructor/courses/${courseId}/resources`,
		{ params },
	);
	return data;
}

export async function createResource(
	courseId: string,
	data: ICreateResourcePayload,
) {
	const response = await axiosInstance.post<IResource>(
		`/instructor/courses/${courseId}/resources`,
		data,
	);
	return response.data;
}

export async function updateResource(id: string, data: IUpdateResourcePayload) {
	const response = await axiosInstance.patch<IResource>(
		`/instructor/resources/${id}`,
		data,
	);
	return response.data;
}

export async function deleteResource(id: string) {
	await axiosInstance.delete(`/instructor/resources/${id}`);
}

export async function reorderResources(
	courseId: string,
	orders: { id: number; order: number }[],
) {
	const response = await axiosInstance.patch<{ success: boolean }>(
		`/instructor/courses/${courseId}/resources/reorder`,
		{ orders },
	);
	return response.data;
}
