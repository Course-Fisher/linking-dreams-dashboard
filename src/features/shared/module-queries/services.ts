import { axiosInstance } from "#/lib/api-client";
import type { CursorPaginationParams, IPaginatedResponse } from "#/types";
import type {
	ICreateModuleQueryPayload,
	IReplyModuleQueryPayload,
} from "./schema";
import type { IModuleQueryListItem, IModuleQueryThread } from "./types";

const moduleQueriesPath = (moduleId: string) => `/modules/${moduleId}/queries`;

export async function createModuleQuery(
	moduleId: string,
	payload: ICreateModuleQueryPayload,
) {
	const { data } = await axiosInstance.post<IModuleQueryThread>(
		moduleQueriesPath(moduleId),
		payload,
	);
	return data;
}

export async function getMyModuleQuery(moduleId: string) {
	const { data } = await axiosInstance.get<IModuleQueryThread>(
		`${moduleQueriesPath(moduleId)}/mine`,
	);
	return data;
}

export async function getModuleQueries(
	moduleId: string,
	params?: CursorPaginationParams,
) {
	const { data } = await axiosInstance.get<
		IPaginatedResponse<IModuleQueryListItem>
	>(moduleQueriesPath(moduleId), { params });
	return data;
}

export async function getModuleQuery(id: string) {
	const { data } = await axiosInstance.get<IModuleQueryThread>(
		`/module-queries/${id}`,
	);
	return data;
}

export async function replyModuleQuery(
	id: string,
	payload: IReplyModuleQueryPayload,
) {
	const { data } = await axiosInstance.post<IModuleQueryThread>(
		`/module-queries/${id}/messages`,
		payload,
	);
	return data;
}

export async function resolveModuleQuery(id: string, isResolved: boolean) {
	const { data } = await axiosInstance.patch<IModuleQueryThread>(
		`/module-queries/${id}/resolve`,
		{ isResolved },
	);
	return data;
}
