import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { IPaginatedResponse } from "#/types";
import { notificationsKeys } from "./constants";
import type {
	ICreateNotificationPayload,
	IUpdateNotificationPayload,
} from "./schema";
import {
	createNotification,
	deleteNotification,
	markAllNotificationsRead,
	updateNotification,
} from "./services";
import type { INotification } from "./types";

export function useCreateNotification() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: ICreateNotificationPayload) => createNotification(data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: notificationsKeys.lists() });
		},
	});
}

export function useUpdateNotification() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({
			id,
			data,
		}: {
			id: string;
			data: IUpdateNotificationPayload;
		}) => updateNotification(id, data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: notificationsKeys.lists() });
		},
	});
}

/**
 * Marks every unread notification as read in a single API call. Optimistically
 * clears the unread badge and flips cached list items to read, then revalidates
 * once on settle — so it never fans out into one request per notification.
 */
export function useMarkAllNotificationsRead() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: markAllNotificationsRead,
		onMutate: async () => {
			await queryClient.cancelQueries({ queryKey: notificationsKeys.all });

			const previousUnread = queryClient.getQueryData<{ unreadCount: number }>(
				notificationsKeys.unreadCount(),
			);

			queryClient.setQueryData(notificationsKeys.unreadCount(), {
				unreadCount: 0,
			});
			queryClient.setQueriesData<IPaginatedResponse<INotification>>(
				{ queryKey: notificationsKeys.lists() },
				(old) =>
					old
						? {
								...old,
								data: old.data.map((n) => ({ ...n, isRead: true })),
							}
						: old,
			);

			return { previousUnread };
		},
		onError: (_error, _variables, context) => {
			if (context?.previousUnread) {
				queryClient.setQueryData(
					notificationsKeys.unreadCount(),
					context.previousUnread,
				);
			}
		},
		onSettled: () => {
			queryClient.invalidateQueries({
				queryKey: notificationsKeys.unreadCount(),
			});
			queryClient.invalidateQueries({ queryKey: notificationsKeys.lists() });
		},
	});
}

export function useDeleteNotification() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (id: string) => deleteNotification(id),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: notificationsKeys.lists() });
		},
	});
}
