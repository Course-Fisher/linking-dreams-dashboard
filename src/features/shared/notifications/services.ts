import { type Persona, personaPath } from "#/lib/persona";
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

export async function getAdminNotifications(params?: {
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
		"/admin/notifications",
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

export async function getSendableNotificationTypes(
	persona: Persona,
): Promise<INotificationTypeOption[]> {
	const { data } = await axiosInstance.get<INotificationTypeOption[]>(
		personaPath(persona, "/notifications/sendable-types"),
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

export async function getUnreadByType(): Promise<{
	counts: Record<string, number>;
}> {
	const { data } = await axiosInstance.get<{ counts: Record<string, number> }>(
		"/notifications/unread/by-type",
	);
	return data;
}

export async function createNotification(
	persona: Persona,
	payload: ICreateNotificationPayload,
): Promise<INotification> {
	const { data } = await axiosInstance.post<INotification>(
		personaPath(persona, "/notifications"),
		payload,
	);
	return data;
}

export async function broadcastNotification(
	persona: Persona,
	payload: IBroadcastNotificationPayload,
): Promise<{ count: number }> {
	const { data } = await axiosInstance.post<{ count: number }>(
		personaPath(persona, "/notifications/broadcast"),
		payload,
	);
	return data;
}

export async function updateNotification(
	persona: Persona,
	id: string,
	payload: IUpdateNotificationPayload,
): Promise<INotification> {
	const { data } = await axiosInstance.patch<INotification>(
		personaPath(persona, `/notifications/${id}`),
		payload,
	);
	return data;
}

export async function deleteNotification(
	persona: Persona,
	id: string,
): Promise<void> {
	await axiosInstance.delete(personaPath(persona, `/notifications/${id}`));
}

export async function markAllNotificationsRead(): Promise<void> {
	await axiosInstance.patch("/notifications/read-all");
}

export async function markNotificationTypesRead(
	types: readonly string[],
): Promise<void> {
	await axiosInstance.patch("/notifications/read-by-type", { types });
}

export async function markNotificationRead(id: number): Promise<void> {
	await axiosInstance.patch(`/notifications/${id}/read`);
}
