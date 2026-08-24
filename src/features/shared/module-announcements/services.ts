import { axiosInstance } from "#/lib/api-client";
import { type Persona, personaPath } from "#/lib/persona";
import type {
	ICreateModuleAnnouncementPayload,
	IUpdateModuleAnnouncementPayload,
} from "./schema";
import type { IModuleAnnouncement } from "./types";

const moduleAnnouncementsPath = (moduleId: string) =>
	`/modules/${moduleId}/announcements`;
const staffModuleAnnouncementsPath = (persona: Persona, moduleId: string) =>
	personaPath(persona, `/modules/${moduleId}/announcements`);

export async function fetchModuleAnnouncements(moduleId: string) {
	const { data } = await axiosInstance.get<IModuleAnnouncement[]>(
		moduleAnnouncementsPath(moduleId),
	);
	return data;
}

export async function createModuleAnnouncement(
	persona: Persona,
	moduleId: string,
	data: ICreateModuleAnnouncementPayload,
) {
	const { moduleId: _moduleId, ...body } = data;
	const response = await axiosInstance.post<IModuleAnnouncement>(
		staffModuleAnnouncementsPath(persona, moduleId),
		body,
	);
	return response.data;
}

export async function updateModuleAnnouncement(
	persona: Persona,
	id: string,
	data: IUpdateModuleAnnouncementPayload,
) {
	const response = await axiosInstance.patch<IModuleAnnouncement>(
		personaPath(persona, `/module-announcements/${id}`),
		data,
	);
	return response.data;
}

export async function deleteModuleAnnouncement(persona: Persona, id: string) {
	await axiosInstance.delete(
		personaPath(persona, `/module-announcements/${id}`),
	);
}
