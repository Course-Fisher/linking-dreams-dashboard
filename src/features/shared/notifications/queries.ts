import { queryOptions } from "@tanstack/react-query";
import { notificationsKeys } from "./constants";
import { getNotifications, getUnreadNotificationsCount } from "./services";

export const getNotificationsOptions = (params?: {
	cursor?: string;
	limit?: number;
	type?: string;
	isRead?: boolean;
}) => {
	return queryOptions({
		queryKey: notificationsKeys.lists(params),
		queryFn: () => getNotifications(params),
	});
};

export const getUnreadNotificationsCountOptions = () => {
	return queryOptions({
		queryKey: notificationsKeys.unreadCount(),
		queryFn: () => getUnreadNotificationsCount(),
	});
};
