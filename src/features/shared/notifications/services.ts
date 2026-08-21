import { axiosInstance } from "@/lib/api-client";
import type {
	IBroadcastNotificationPayload,
	ICreateNotificationPayload,
	IUpdateNotificationPayload,
} from "./schema";
import type { INotification, INotificationsPage } from "./types";

export async function getNotifications(params?: {
	page?: number;
	limit?: number;
	type?: string | string[];
	category?: string;
	studentId?: string;
	audience?: "student" | "instructor" | "admin";
	isRead?: boolean;
	broadcastId?: string;
	sortBy?: "createdAt" | "type" | "isRead";
	sortOrder?: "asc" | "desc";
}): Promise<INotificationsPage> {
	const { data } = await axiosInstance.get<INotificationsPage>(
		"/notifications",
		{ params },
	);
	return data;
}

export interface INotificationFilterOptions {
	persona: "admin" | "instructor" | "student";
	categories: { value: string; label: string; types: string[] }[];
	types: { value: string; label: string }[];
}

export async function getNotificationFilters(): Promise<INotificationFilterOptions> {
	const { data } = await axiosInstance.get<INotificationFilterOptions>(
		"/notifications/filters",
	);
	return data;
}

export interface INotificationTypeOption {
	value: string;
	label: string;
}

export async function getSendableNotificationTypes(): Promise<
	INotificationTypeOption[]
> {
	const { data } = await axiosInstance.get<INotificationTypeOption[]>(
		"/notifications/sendable-types",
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

export async function broadcastNotification(
	payload: IBroadcastNotificationPayload,
): Promise<{ count: number }> {
	const { data } = await axiosInstance.post<{ count: number }>(
		"/notifications/broadcast",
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

export async function markAllNotificationsRead(): Promise<void> {
	await axiosInstance.patch("/notifications/read-all");
}

export async function markNotificationRead(id: number): Promise<void> {
	await axiosInstance.patch(`/notifications/${id}/read`);
}
