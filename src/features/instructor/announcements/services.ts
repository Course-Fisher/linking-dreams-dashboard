import type { CursorPaginationParams, IPaginatedResponse } from "#/types";
import { axiosInstance } from "#/lib/api-client";
import type {
	ICreateAnnouncementPayload,
	IUpdateAnnouncementPayload,
} from "./schema";
import type { IAnnouncement } from "./types";

const announcementsPath = (courseId: string) =>
	`/instructor/courses/${courseId}/announcements`;

export async function fetchCourseAnnouncements(
	courseId: string,
	params?: CursorPaginationParams,
): Promise<IPaginatedResponse<IAnnouncement>> {
	const { data } = await axiosInstance.get<IPaginatedResponse<IAnnouncement>>(
		announcementsPath(courseId),
		{ params },
	);
	return data;
}

export async function createAnnouncement(
	courseId: string,
	payload: ICreateAnnouncementPayload,
): Promise<IAnnouncement> {
	const { data } = await axiosInstance.post<IAnnouncement>(
		announcementsPath(courseId),
		payload,
	);
	return data;
}

export async function updateAnnouncement(
	courseId: string,
	id: string,
	payload: IUpdateAnnouncementPayload,
): Promise<IAnnouncement> {
	const { data } = await axiosInstance.patch<IAnnouncement>(
		`${announcementsPath(courseId)}/${id}`,
		payload,
	);
	return data;
}

export async function deleteAnnouncement(
	courseId: string,
	id: string,
): Promise<void> {
	await axiosInstance.delete(`${announcementsPath(courseId)}/${id}`);
}
