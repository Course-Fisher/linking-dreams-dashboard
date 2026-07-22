import { axiosInstance } from "#/lib/api-client";
import type { CursorPaginationParams, IPaginatedResponse } from "#/types";
import type {
	ICreateModuleAssignmentPayload,
	IUpdateModuleAssignmentPayload,
} from "./schema";
import type { IModuleAssignment } from "./types";

const moduleAssignmentsPath = (moduleId: string) =>
	`/modules/${moduleId}/assignments`;

export async function fetchModuleAssignments(
	moduleId: string,
	params?: CursorPaginationParams,
) {
	const { data } = await axiosInstance.get<
		IPaginatedResponse<IModuleAssignment>
	>(moduleAssignmentsPath(moduleId), { params });
	return data;
}

export async function createModuleAssignment(
	moduleId: string,
	data: ICreateModuleAssignmentPayload,
) {
	const { moduleId: _moduleId, ...body } = data;
	const response = await axiosInstance.post<IModuleAssignment>(
		moduleAssignmentsPath(moduleId),
		body,
	);
	return response.data;
}

export async function updateModuleAssignment(
	id: string,
	data: IUpdateModuleAssignmentPayload,
) {
	const response = await axiosInstance.patch<IModuleAssignment>(
		`/module-assignments/${id}`,
		data,
	);
	return response.data;
}

export async function deleteModuleAssignment(id: string) {
	await axiosInstance.delete(`/module-assignments/${id}`);
}

export async function reorderModuleAssignments(
	moduleId: string,
	orders: { id: number; order: number }[],
) {
	const response = await axiosInstance.patch<{ success: boolean }>(
		`${moduleAssignmentsPath(moduleId)}/reorder`,
		{ orders },
	);
	return response.data;
}
