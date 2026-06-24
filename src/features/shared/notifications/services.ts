import type { IPaginatedResponse } from "#/types";
import { axiosInstance } from "@/lib/api-client";
import type {
	ICreateNotificationPayload,
	IUpdateNotificationPayload,
} from "./schema";
import type { INotification } from "./types";

export async function getNotifications(params?: {
	cursor?: string;
	limit?: number;
	type?: string;
	isRead?: boolean;
}): Promise<IPaginatedResponse<INotification>> {
	const { data } = await axiosInstance.get<IPaginatedResponse<INotification>>(
		"/notifications",
		{ params },
	);
	return data;
}

export async function getUnreadNotificationsCount(): Promise<{
	unreadCount: number;
}> {
	const { data } = await axiosInstance.get<{ unreadCount: number }>(
		"/notifications/unread",
	);
	return data;
}

export async function createNotification(
	payload: ICreateNotificationPayload,
): Promise<INotification> {
	const { data } = await axiosInstance.post<INotification>(
		"/notifications",
		payload,
	);
	return data;
}

export async function updateNotification(
	id: string,
	payload: IUpdateNotificationPayload,
): Promise<INotification> {
	const { data } = await axiosInstance.patch<INotification>(
		`/notifications/${id}`,
		payload,
	);
	return data;
}

export async function deleteNotification(id: string): Promise<void> {
	await axiosInstance.delete(`/notifications/${id}`);
}

/**
 * Marks all of the current user's unread notifications as read in a single
 * request. Backend route: `PATCH /notifications/read-all` (no body).
 */
export async function markAllNotificationsRead(): Promise<void> {
	await axiosInstance.patch("/notifications/read-all");
}
