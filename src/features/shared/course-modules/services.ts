import { axiosInstance } from "#/lib/api-client";
import { type Persona, personaPath } from "#/lib/persona";
import type { IPaginatedResponse } from "#/types";
import type {
	ICourseModule,
	IModuleBundle,
	IModuleMatrix,
	IOfferData,
	IOfferResponse,
	ModuleType,
} from "./types";

const modulesPath = (persona: Persona, courseId: string) =>
	personaPath(persona, `/courses/${courseId}/manage-modules`);
const studentModulesPath = (courseId: string) => `/courses/${courseId}/modules`;

export async function fetchCourseModules(persona: Persona, courseId: string) {
	const { data } = await axiosInstance.get<IPaginatedResponse<ICourseModule>>(
		modulesPath(persona, courseId),
		{ params: { limit: 100 } },
	);
	return data;
}

export async function fetchCourseModule(
	persona: Persona,
	courseId: string,
	id: string,
) {
	const { data } = await axiosInstance.get<ICourseModule>(
		`${modulesPath(persona, courseId)}/${id}`,
	);
	return data;
}

export async function fetchModuleMatrix(persona: Persona, courseId: string) {
	const { data } = await axiosInstance.get<IModuleMatrix>(
		`${modulesPath(persona, courseId)}/matrix`,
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
	shiftFollowingClasses?: boolean;
}

export type IUpdateModulePayload = Partial<ICreateModulePayload>;

export async function createCourseModule(
	persona: Persona,
	courseId: string,
	payload: ICreateModulePayload,
) {
	const { data } = await axiosInstance.post<ICourseModule>(
		modulesPath(persona, courseId),
		payload,
	);
	return data;
}

export async function updateCourseModule(
	persona: Persona,
	courseId: string,
	id: string,
	payload: IUpdateModulePayload,
) {
	const { data } = await axiosInstance.patch<ICourseModule>(
		`${modulesPath(persona, courseId)}/${id}`,
		payload,
	);
	return data;
}

export async function deleteCourseModule(
	persona: Persona,
	courseId: string,
	id: string,
) {
	await axiosInstance.delete(`${modulesPath(persona, courseId)}/${id}`);
}

export async function reorderCourseModules(
	persona: Persona,
	courseId: string,
	orders: { id: number; order: number }[],
) {
	const { data } = await axiosInstance.patch<{ success: boolean }>(
		`${modulesPath(persona, courseId)}/reorder`,
		{ orders },
	);
	return data;
}

export interface IBundleGroupPayload {
	title?: string;
	moduleIds: number[];
	price: number;
}

export async function fetchModuleBundles(persona: Persona, courseId: string) {
	const { data } = await axiosInstance.get<IModuleBundle[]>(
		`${modulesPath(persona, courseId)}/bundles`,
	);
	return data;
}

export async function setModuleBundles(
	persona: Persona,
	courseId: string,
	bundles: IBundleGroupPayload[],
) {
	const { data } = await axiosInstance.patch<{ success: boolean }>(
		`${modulesPath(persona, courseId)}/bundles`,
		{ bundles },
	);
	return data;
}

export async function createOfferModule(
	persona: Persona,
	courseId: string,
	payload: ICreateModulePayload,
) {
	const { data } = await axiosInstance.post<ICourseModule>(
		`${modulesPath(persona, courseId)}/offers`,
		payload,
	);
	return data;
}

export async function updateModuleOffer(
	persona: Persona,
	courseId: string,
	moduleId: string,
	payload: { offerData?: IOfferData },
) {
	const { data } = await axiosInstance.patch<ICourseModule>(
		`${modulesPath(persona, courseId)}/${moduleId}/offers`,
		payload,
	);
	return data;
}

export async function fetchOfferResponses(
	persona: Persona,
	courseId: string,
	moduleId: string,
) {
	const { data } = await axiosInstance.get<IOfferResponse[]>(
		`${modulesPath(persona, courseId)}/${moduleId}/responses`,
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
