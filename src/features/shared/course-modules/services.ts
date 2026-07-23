import { axiosInstance } from "#/lib/api-client";
import type { IPaginatedResponse } from "#/types";
import type { ICourseModule, IModuleBundle, IModuleMatrix } from "./types";

const modulesPath = (courseId: string) => `/courses/${courseId}/modules`;

export async function fetchCourseModules(courseId: string) {
	const { data } = await axiosInstance.get<IPaginatedResponse<ICourseModule>>(
		modulesPath(courseId),
		{ params: { limit: 100 } },
	);
	return data;
}

export async function fetchCourseModule(courseId: string, id: string) {
	const { data } = await axiosInstance.get<ICourseModule>(
		`${modulesPath(courseId)}/${id}`,
	);
	return data;
}

export async function fetchModuleMatrix(courseId: string) {
	const { data } = await axiosInstance.get<IModuleMatrix>(
		`${modulesPath(courseId)}/matrix`,
	);
	return data;
}

export interface ICreateModulePayload {
	title: string;
	description?: string;
	joinClassUrl?: string;
	recordedClassUrl?: string;
	startTime?: string;
	endTime?: string;
	isPublished?: boolean;
	status?: ICourseModule["status"];
}

export type IUpdateModulePayload = Partial<ICreateModulePayload>;

export async function createCourseModule(
	courseId: string,
	payload: ICreateModulePayload,
) {
	const { data } = await axiosInstance.post<ICourseModule>(
		modulesPath(courseId),
		payload,
	);
	return data;
}

export async function updateCourseModule(
	courseId: string,
	id: string,
	payload: IUpdateModulePayload,
) {
	const { data } = await axiosInstance.patch<ICourseModule>(
		`${modulesPath(courseId)}/${id}`,
		payload,
	);
	return data;
}

export async function deleteCourseModule(courseId: string, id: string) {
	await axiosInstance.delete(`${modulesPath(courseId)}/${id}`);
}

export async function reorderCourseModules(
	courseId: string,
	orders: { id: number; order: number }[],
) {
	const { data } = await axiosInstance.patch<{ success: boolean }>(
		`${modulesPath(courseId)}/reorder`,
		{ orders },
	);
	return data;
}

export async function setModulePriceSplit(
	courseId: string,
	allocations: { moduleId: number; price: number }[],
) {
	const { data } = await axiosInstance.patch<{ success: boolean }>(
		`${modulesPath(courseId)}/price-split`,
		{ allocations },
	);
	return data;
}

export interface IBundleGroupPayload {
	title?: string;
	moduleIds: number[];
	price: number;
}

export async function fetchModuleBundles(courseId: string) {
	const { data } = await axiosInstance.get<IModuleBundle[]>(
		`${modulesPath(courseId)}/bundles`,
	);
	return data;
}

export async function setModuleBundles(
	courseId: string,
	bundles: IBundleGroupPayload[],
) {
	const { data } = await axiosInstance.patch<{ success: boolean }>(
		`${modulesPath(courseId)}/bundles`,
		{ bundles },
	);
	return data;
}
