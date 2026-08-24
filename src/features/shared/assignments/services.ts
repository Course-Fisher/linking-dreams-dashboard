import { axiosInstance } from "#/lib/api-client";
import { type Persona, personaPath } from "#/lib/persona";
import type { CursorPaginationParams, IPaginatedResponse } from "#/types";
import type {
	ICreateAssignmentPayload,
	IUpdateAssignmentPayload,
} from "./schema";
import type { IAssignment } from "./types";

const lessonAssignmentsPath = (persona: Persona, lessonId: string) =>
	personaPath(persona, `/lessons/${lessonId}/assignments`);

export async function fetchLessonAssignments(
	persona: Persona,
	lessonId: string,
	params?: CursorPaginationParams,
) {
	const { data } = await axiosInstance.get<IPaginatedResponse<IAssignment>>(
		lessonAssignmentsPath(persona, lessonId),
		{ params },
	);
	return data;
}

export async function createAssignment(
	persona: Persona,
	lessonId: string,
	data: ICreateAssignmentPayload,
) {
	const response = await axiosInstance.post<IAssignment>(
		lessonAssignmentsPath(persona, lessonId),
		data,
	);
	return response.data;
}

export async function updateAssignment(
	persona: Persona,
	id: string,
	data: IUpdateAssignmentPayload,
) {
	const response = await axiosInstance.patch<IAssignment>(
		personaPath(persona, `/assignments/${id}`),
		data,
	);
	return response.data;
}

export async function deleteAssignment(persona: Persona, id: string) {
	await axiosInstance.delete(personaPath(persona, `/assignments/${id}`));
}

export async function reorderAssignments(
	persona: Persona,
	lessonId: string,
	orders: { id: number; order: number }[],
) {
	const response = await axiosInstance.patch<{ success: boolean }>(
		`${lessonAssignmentsPath(persona, lessonId)}/reorder`,
		{ orders },
	);
	return response.data;
}
