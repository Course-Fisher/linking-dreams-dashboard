import { axiosInstance } from "#/lib/api-client";
import type { CursorPaginationParams, IPaginatedResponse } from "#/types";
import type {
	ICreateModuleNotePayload,
	IUpdateModuleNotePayload,
} from "./schema";
import type { IModuleNote } from "./types";

const moduleNotesPath = (moduleId: string) => `/modules/${moduleId}/notes`;

export async function fetchModuleNotes(
	moduleId: string,
	params?: CursorPaginationParams,
) {
	const { data } = await axiosInstance.get<IPaginatedResponse<IModuleNote>>(
		moduleNotesPath(moduleId),
		{ params },
	);
	return data;
}

export async function createModuleNote(
	moduleId: string,
	data: ICreateModuleNotePayload,
) {
	const { moduleId: _moduleId, ...body } = data;
	const response = await axiosInstance.post<IModuleNote>(
		moduleNotesPath(moduleId),
		body,
	);
	return response.data;
}

export async function updateModuleNote(
	id: string,
	data: IUpdateModuleNotePayload,
) {
	const response = await axiosInstance.patch<IModuleNote>(
		`/module-notes/${id}`,
		data,
	);
	return response.data;
}

export async function deleteModuleNote(id: string) {
	await axiosInstance.delete(`/module-notes/${id}`);
}
