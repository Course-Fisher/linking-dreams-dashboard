import { axiosInstance } from "#/lib/api-client";
import { type Persona, personaPath } from "#/lib/persona";
import type {
	ICreateModuleAssignmentPayload,
	IUpdateModuleAssignmentPayload,
} from "./schema";
import type { IModuleAssignment } from "./types";

const moduleAssignmentsPath = (moduleId: string) =>
	`/modules/${moduleId}/assignments`;

const staffModuleAssignmentsPath = (persona: Persona, moduleId: string) =>
	personaPath(persona, `/modules/${moduleId}/assignments`);

export async function fetchModuleAssignments(moduleId: string) {
	const { data } = await axiosInstance.get<IModuleAssignment[]>(
		moduleAssignmentsPath(moduleId),
	);
	return data;
}

export async function createModuleAssignment(
	persona: Persona,
	moduleId: string,
	data: ICreateModuleAssignmentPayload,
) {
	const { moduleId: _moduleId, ...body } = data;
	const response = await axiosInstance.post<IModuleAssignment>(
		staffModuleAssignmentsPath(persona, moduleId),
		body,
	);
	return response.data;
}

export async function updateModuleAssignment(
	persona: Persona,
	id: string,
	data: IUpdateModuleAssignmentPayload,
) {
	const response = await axiosInstance.patch<IModuleAssignment>(
		personaPath(persona, `/module-assignments/${id}`),
		data,
	);
	return response.data;
}

export async function deleteModuleAssignment(persona: Persona, id: string) {
	await axiosInstance.delete(personaPath(persona, `/module-assignments/${id}`));
}

export async function reorderModuleAssignments(
	persona: Persona,
	moduleId: string,
	orders: { id: number; order: number }[],
) {
	const response = await axiosInstance.patch<{ success: boolean }>(
		`${staffModuleAssignmentsPath(persona, moduleId)}/reorder`,
		{ orders },
	);
	return response.data;
}
