import { axiosInstance } from "#/lib/api-client";
import type { CursorPaginationParams, IPaginatedResponse } from "#/types";
import type {
	ICreateAssignmentPayload,
	IUpdateAssignmentPayload,
} from "./schema";
import type { IAssignment } from "./types";

const lessonAssignmentsPath = (lessonId: string) =>
	`/lessons/${lessonId}/assignments`;

export async function fetchLessonAssignments(
	lessonId: string,
	params?: CursorPaginationParams,
) {
	const { data } = await axiosInstance.get<IPaginatedResponse<IAssignment>>(
		lessonAssignmentsPath(lessonId),
		{ params },
	);
	return data;
}

export async function createAssignment(
	lessonId: string,
	data: ICreateAssignmentPayload,
) {
	const response = await axiosInstance.post<IAssignment>(
		lessonAssignmentsPath(lessonId),
		data,
	);
	return response.data;
}

export async function updateAssignment(
	id: string,
	data: IUpdateAssignmentPayload,
) {
	const response = await axiosInstance.patch<IAssignment>(
		`/assignments/${id}`,
		data,
	);
	return response.data;
}

export async function deleteAssignment(id: string) {
	await axiosInstance.delete(`/assignments/${id}`);
}

export async function reorderAssignments(
	lessonId: string,
	orders: { id: number; order: number }[],
) {
	const response = await axiosInstance.patch<{ success: boolean }>(
		`${lessonAssignmentsPath(lessonId)}/reorder`,
		{ orders },
	);
	return response.data;
}
