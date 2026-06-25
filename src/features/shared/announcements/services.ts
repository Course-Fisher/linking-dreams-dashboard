import type { CursorPaginationParams, IPaginatedResponse } from "#/types";
import { axiosInstance } from "@/lib/api-client";
import type {
	ICreateAnnouncementPayload,
	IUpdateAnnouncementPayload,
} from "./schema";
import type { IAnnouncement } from "./types";

const announcementsPath = (isAdmin: boolean, courseId: string) =>
	`/${isAdmin ? "admin" : "instructor"}/courses/${courseId}/announcements`;

export async function fetchCourseAnnouncements(
	isAdmin: boolean,
	courseId: string,
	params?: CursorPaginationParams,
): Promise<IPaginatedResponse<IAnnouncement>> {
	const { data } = await axiosInstance.get<IPaginatedResponse<IAnnouncement>>(
		announcementsPath(isAdmin, courseId),
		{ params },
	);
	return data;
}

export async function createAnnouncement(
	isAdmin: boolean,
	courseId: string,
	payload: ICreateAnnouncementPayload,
): Promise<IAnnouncement> {
	const { data } = await axiosInstance.post<IAnnouncement>(
		announcementsPath(isAdmin, courseId),
		payload,
	);
	return data;
}

export async function updateAnnouncement(
	isAdmin: boolean,
	courseId: string,
	id: string,
	payload: IUpdateAnnouncementPayload,
): Promise<IAnnouncement> {
	const { data } = await axiosInstance.patch<IAnnouncement>(
		`${announcementsPath(isAdmin, courseId)}/${id}`,
		payload,
	);
	return data;
}

export async function deleteAnnouncement(
	isAdmin: boolean,
	courseId: string,
	id: string,
): Promise<void> {
	await axiosInstance.delete(`${announcementsPath(isAdmin, courseId)}/${id}`);
}
