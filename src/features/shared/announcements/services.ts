import { axiosInstance } from "@/lib/api-client";
import type { CursorPaginationParams, IPaginatedResponse } from "#/types";
import type { IAnnouncement } from "./types";
import type {
	ICreateAnnouncementPayload,
	IUpdateAnnouncementPayload,
} from "./schema";

export async function fetchCourseAnnouncements(
	courseId: string,
	params?: CursorPaginationParams,
): Promise<IPaginatedResponse<IAnnouncement>> {
	const { data } = await axiosInstance.get<IPaginatedResponse<IAnnouncement>>(
		`/courses/${courseId}/announcements`,
		{ params },
	);
	return data;
}

export async function createAnnouncement(
	courseId: string,
	payload: ICreateAnnouncementPayload,
): Promise<IAnnouncement> {
	const { data } = await axiosInstance.post<IAnnouncement>(
		`/courses/${courseId}/announcements`,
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
		`/courses/${courseId}/announcements/${id}`,
		payload,
	);
	return data;
}

export async function deleteAnnouncement(
	courseId: string,
	id: string,
): Promise<void> {
	await axiosInstance.delete(`/courses/${courseId}/announcements/${id}`);
}
