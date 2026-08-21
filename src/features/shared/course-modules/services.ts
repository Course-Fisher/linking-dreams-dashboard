import { axiosInstance } from "#/lib/api-client";
import type { IPaginatedResponse } from "#/types";
import type {
	ICourseModule,
	IModuleBundle,
	IModuleMatrix,
	IOfferData,
	IOfferResponse,
	ModuleType,
} from "./types";

const modulesPath = (courseId: string) => `/courses/${courseId}/manage-modules`;
const studentModulesPath = (courseId: string) => `/courses/${courseId}/modules`;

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
	liveStartedAt?: string;
	liveEndedAt?: string;
	isPublished?: boolean;
	status?: ICourseModule["status"];
	type?: ModuleType;
	offerData?: IOfferData;
	cancellationReason?: string;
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

export async function createOfferModule(
	courseId: string,
	payload: ICreateModulePayload,
) {
	const { data } = await axiosInstance.post<ICourseModule>(
		`${modulesPath(courseId)}/offers`,
		payload,
	);
	return data;
}

export async function updateModuleOffer(
	courseId: string,
	moduleId: string,
	payload: { offerData?: IOfferData },
) {
	const { data } = await axiosInstance.patch<ICourseModule>(
		`${modulesPath(courseId)}/${moduleId}/offers`,
		payload,
	);
	return data;
}

export async function fetchOfferResponses(courseId: string, moduleId: string) {
	const { data } = await axiosInstance.get<IOfferResponse[]>(
		`${modulesPath(courseId)}/${moduleId}/responses`,
	);
	return data;
}

export async function respondToModuleOffer(
	courseId: string,
	moduleId: string,
	choiceId?: string,
) {
	const { data } = await axiosInstance.post(
		`${studentModulesPath(courseId)}/${moduleId}/respond`,
		{ choiceId },
	);
	return data;
}
