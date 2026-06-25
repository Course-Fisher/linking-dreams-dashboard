import type { CursorPaginationParams, IPaginatedResponse } from "#/types";
import { axiosInstance } from "@/lib/api-client";
import type { ICreateResourcePayload, IUpdateResourcePayload } from "./schema";
import type { IResource } from "./types";

const coursesPath = (isAdmin: boolean) =>
	`/${isAdmin ? "admin" : "instructor"}/courses`;
const resourcePath = (isAdmin: boolean, id: string) =>
	`/${isAdmin ? "admin" : "instructor"}/resources/${id}`;

export async function fetchResources(
	isAdmin: boolean,
	courseId: string,
	params?: CursorPaginationParams,
) {
	const { data } = await axiosInstance.get<IPaginatedResponse<IResource>>(
		`${coursesPath(isAdmin)}/${courseId}/resources`,
		{ params },
	);
	return data;
}

export async function createResource(
	isAdmin: boolean,
	courseId: string,
	data: ICreateResourcePayload,
) {
	const response = await axiosInstance.post<IResource>(
		`${coursesPath(isAdmin)}/${courseId}/resources`,
		data,
	);
	return response.data;
}

export async function updateResource(
	isAdmin: boolean,
	id: string,
	data: IUpdateResourcePayload,
) {
	const response = await axiosInstance.patch<IResource>(
		resourcePath(isAdmin, id),
		data,
	);
	return response.data;
}

export async function deleteResource(isAdmin: boolean, id: string) {
	await axiosInstance.delete(resourcePath(isAdmin, id));
}

export async function reorderResources(
	isAdmin: boolean,
	courseId: string,
	orders: { id: number; order: number }[],
) {
	const response = await axiosInstance.patch<{ success: boolean }>(
		`${coursesPath(isAdmin)}/${courseId}/resources/reorder`,
		{ orders },
	);
	return response.data;
}
