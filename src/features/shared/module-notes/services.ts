import { axiosInstance } from "#/lib/api-client";
import { type Persona, personaPath } from "#/lib/persona";
import type {
	ICreateModuleNotePayload,
	IUpdateModuleNotePayload,
} from "./schema";
import type { IModuleNote } from "./types";

const moduleNotesPath = (moduleId: string) => `/modules/${moduleId}/notes`;
const staffModuleNotesPath = (persona: Persona, moduleId: string) =>
	personaPath(persona, `/modules/${moduleId}/notes`);

export async function fetchModuleNotes(moduleId: string) {
	const { data } = await axiosInstance.get<IModuleNote[]>(
		moduleNotesPath(moduleId),
	);
	return data;
}

export async function createModuleNote(
	persona: Persona,
	moduleId: string,
	data: ICreateModuleNotePayload,
) {
	const { moduleId: _moduleId, ...body } = data;
	const response = await axiosInstance.post<IModuleNote>(
		staffModuleNotesPath(persona, moduleId),
		body,
	);
	return response.data;
}

export async function updateModuleNote(
	persona: Persona,
	id: string,
	data: IUpdateModuleNotePayload,
) {
	const response = await axiosInstance.patch<IModuleNote>(
		personaPath(persona, `/module-notes/${id}`),
		data,
	);
	return response.data;
}

export async function deleteModuleNote(persona: Persona, id: string) {
	await axiosInstance.delete(personaPath(persona, `/module-notes/${id}`));
}

export async function reorderModuleNotes(
	persona: Persona,
	moduleId: string,
	orders: { id: number; order: number }[],
) {
	const response = await axiosInstance.patch<{ success: boolean }>(
		`${staffModuleNotesPath(persona, moduleId)}/reorder`,
		{ orders },
	);
	return response.data;
}
