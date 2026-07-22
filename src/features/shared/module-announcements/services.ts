import { axiosInstance } from "#/lib/api-client";
import type { CursorPaginationParams, IPaginatedResponse } from "#/types";
import type {
	ICreateModuleAnnouncementPayload,
	IUpdateModuleAnnouncementPayload,
} from "./schema";
import type { IModuleAnnouncement } from "./types";

const moduleAnnouncementsPath = (moduleId: string) =>
	`/modules/${moduleId}/announcements`;

export async function fetchModuleAnnouncements(
	moduleId: string,
	params?: CursorPaginationParams,
) {
	const { data } = await axiosInstance.get<
		IPaginatedResponse<IModuleAnnouncement>
	>(moduleAnnouncementsPath(moduleId), { params });
	return data;
}

export async function createModuleAnnouncement(
	moduleId: string,
	data: ICreateModuleAnnouncementPayload,
) {
	const { moduleId: _moduleId, ...body } = data;
	const response = await axiosInstance.post<IModuleAnnouncement>(
		moduleAnnouncementsPath(moduleId),
		body,
	);
	return response.data;
}

export async function updateModuleAnnouncement(
	id: string,
	data: IUpdateModuleAnnouncementPayload,
) {
	const response = await axiosInstance.patch<IModuleAnnouncement>(
		`/module-announcements/${id}`,
		data,
	);
	return response.data;
}

export async function deleteModuleAnnouncement(id: string) {
	await axiosInstance.delete(`/module-announcements/${id}`);
}
