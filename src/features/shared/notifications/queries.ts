import { keepPreviousData, queryOptions } from "@tanstack/react-query";
import type { Persona } from "#/lib/persona";
import { notificationsKeys } from "./constants";
import {
	getAdminNotifications,
	getNotificationFilters,
	getNotifications,
	getSendableNotificationTypes,
	getUnreadByType,
	getUnreadNotificationsCount,
} from "./services";

export const getNotificationsOptions = (params?: {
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
}) => {
	return queryOptions({
		queryKey: notificationsKeys.list(params),
		queryFn: () => getNotifications(params),
		placeholderData: keepPreviousData,
	});
};

export const getAdminNotificationsOptions = (params?: {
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
}) => {
	return queryOptions({
		queryKey: notificationsKeys.adminList(params),
		queryFn: () => getAdminNotifications(params),
		placeholderData: keepPreviousData,
	});
};

export const getUnreadNotificationsCountOptions = () => {
	return queryOptions({
		queryKey: notificationsKeys.unreadCount(),
		queryFn: () => getUnreadNotificationsCount(),
	});
};

export const getUnreadByTypeOptions = () => {
	return queryOptions({
		queryKey: [...notificationsKeys.unreadCount(), "by-type"],
		queryFn: getUnreadByType,
		refetchInterval: 60_000,
	});
};

export const getNotificationFiltersOptions = () => {
	return queryOptions({
		queryKey: notificationsKeys.filters(),
		queryFn: getNotificationFilters,
		staleTime: 5 * 60 * 1000,
	});
};

export const getSendableNotificationTypesOptions = (persona: Persona) => {
	return queryOptions({
		queryKey: [...notificationsKeys.sendableTypes(), persona],
		queryFn: () => getSendableNotificationTypes(persona),
		staleTime: 5 * 60 * 1000,
	});
};
