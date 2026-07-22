import { axiosInstance } from "#/lib/api-client";
import type { CursorPaginationParams, IPaginatedResponse } from "#/types";
import type {
	ICreateModuleResourcePayload,
	IUpdateModuleResourcePayload,
} from "./schema";
import type { IModuleResource } from "./types";

const moduleResourcesPath = (moduleId: string) =>
	`/modules/${moduleId}/resources`;

export async function fetchModuleResources(
	moduleId: string,
	params?: CursorPaginationParams,
) {
	const { data } = await axiosInstance.get<IPaginatedResponse<IModuleResource>>(
		moduleResourcesPath(moduleId),
		{ params },
	);
	return data;
}

export async function createModuleResource(
	moduleId: string,
	data: ICreateModuleResourcePayload,
) {
	const { moduleId: _moduleId, ...body } = data;
	const response = await axiosInstance.post<IModuleResource>(
		moduleResourcesPath(moduleId),
		body,
	);
	return response.data;
}

export async function updateModuleResource(
	id: string,
	data: IUpdateModuleResourcePayload,
) {
	const response = await axiosInstance.patch<IModuleResource>(
		`/module-resources/${id}`,
		data,
	);
	return response.data;
}

export async function deleteModuleResource(id: string) {
	await axiosInstance.delete(`/module-resources/${id}`);
}

export async function reorderModuleResources(
	moduleId: string,
	orders: { id: number; order: number }[],
) {
	const response = await axiosInstance.patch<{ success: boolean }>(
		`${moduleResourcesPath(moduleId)}/reorder`,
		{ orders },
	);
	return response.data;
}
