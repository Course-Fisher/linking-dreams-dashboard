import { axiosInstance } from "#/lib/api-client";
import { type Persona, personaPath } from "#/lib/persona";
import type { IModuleProgressSummary, IMyModuleProgress } from "./types";

const moduleProgressPath = (moduleId: string) =>
	`/modules/${moduleId}/progress`;

export async function getMyModuleProgress(moduleId: string) {
	const { data } = await axiosInstance.get<IMyModuleProgress>(
		`${moduleProgressPath(moduleId)}/me`,
	);
	return data;
}

export async function getModuleProgressSummary(
	persona: Persona,
	moduleId: string,
) {
	const { data } = await axiosInstance.get<IModuleProgressSummary>(
		personaPath(persona, `/modules/${moduleId}/progress/summary`),
	);
	return data;
}
