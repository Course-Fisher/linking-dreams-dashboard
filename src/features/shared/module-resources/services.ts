import { axiosInstance } from "#/lib/api-client";
import { type Persona, personaPath } from "#/lib/persona";
import type {
	ICreateModuleResourcePayload,
	IUpdateModuleResourcePayload,
} from "./schema";
import type { IModuleResource } from "./types";

const moduleResourcesPath = (moduleId: string) =>
	`/modules/${moduleId}/resources`;
const staffModuleResourcesPath = (persona: Persona, moduleId: string) =>
	personaPath(persona, `/modules/${moduleId}/resources`);

export async function fetchModuleResources(moduleId: string) {
	const { data } = await axiosInstance.get<IModuleResource[]>(
		moduleResourcesPath(moduleId),
	);
	return data;
}

export async function createModuleResource(
	persona: Persona,
	moduleId: string,
	data: ICreateModuleResourcePayload,
) {
	const { moduleId: _moduleId, ...body } = data;
	const response = await axiosInstance.post<IModuleResource>(
		staffModuleResourcesPath(persona, moduleId),
		body,
	);
	return response.data;
}

export async function updateModuleResource(
	persona: Persona,
	id: string,
	data: IUpdateModuleResourcePayload,
) {
	const response = await axiosInstance.patch<IModuleResource>(
		personaPath(persona, `/module-resources/${id}`),
		data,
	);
	return response.data;
}

export async function deleteModuleResource(persona: Persona, id: string) {
	await axiosInstance.delete(personaPath(persona, `/module-resources/${id}`));
}

export async function reorderModuleResources(
	persona: Persona,
	moduleId: string,
	orders: { id: number; order: number }[],
) {
	const response = await axiosInstance.patch<{ success: boolean }>(
		`${staffModuleResourcesPath(persona, moduleId)}/reorder`,
		{ orders },
	);
	return response.data;
}
