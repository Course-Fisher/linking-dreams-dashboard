import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { usePersona } from "#/features/shared/organization/current-access-context";
import { notificationsKeys } from "./constants";
import type {
	IBroadcastNotificationPayload,
	ICreateNotificationPayload,
	IUpdateNotificationPayload,
} from "./schema";
import {
	broadcastNotification,
	createNotification,
	deleteNotification,
	markAllNotificationsRead,
	markNotificationRead,
	updateNotification,
} from "./services";
import type { INotificationsPage } from "./types";

export function useCreateNotification() {
	const queryClient = useQueryClient();
	const persona = usePersona();

	return useMutation({
		mutationFn: (data: ICreateNotificationPayload) =>
			createNotification(persona, data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: notificationsKeys.lists() });
		},
	});
}

export function useBroadcastNotification(options?: { onSuccess?: () => void }) {
	const queryClient = useQueryClient();
	const persona = usePersona();

	return useMutation({
		mutationFn: (data: IBroadcastNotificationPayload) =>
			broadcastNotification(persona, data),
		onSuccess: ({ count }) => {
			toast.success(`Sent to ${count} student${count === 1 ? "" : "s"}`);
			queryClient.invalidateQueries({ queryKey: notificationsKeys.lists() });
			options?.onSuccess?.();
		},
	});
}

export function useUpdateNotification() {
	const queryClient = useQueryClient();
	const persona = usePersona();

	return useMutation({
		mutationFn: ({
			id,
			data,
		}: {
			id: string;
			data: IUpdateNotificationPayload;
		}) => updateNotification(persona, id, data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: notificationsKeys.lists() });
		},
	});
}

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
			queryClient.setQueriesData<INotificationsPage>(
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

export function useMarkNotificationRead() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (id: number) => markNotificationRead(id),
		onMutate: async (id) => {
			await queryClient.cancelQueries({ queryKey: notificationsKeys.all });

			const previousUnread = queryClient.getQueryData<{ unreadCount: number }>(
				notificationsKeys.unreadCount(),
			);
			let wasUnread = false;

			queryClient.setQueriesData<INotificationsPage>(
				{ queryKey: notificationsKeys.lists() },
				(old) => {
					if (!old) return old;
					return {
						...old,
						data: old.data.map((n) => {
							if (n.id !== id) return n;
							if (!n.isRead) wasUnread = true;
							return { ...n, isRead: true };
						}),
					};
				},
			);

			if (wasUnread && previousUnread) {
				queryClient.setQueryData(notificationsKeys.unreadCount(), {
					unreadCount: Math.max(0, previousUnread.unreadCount - 1),
				});
			}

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

export function useDeleteNotification(onSuccessCallback?: () => void) {
	const queryClient = useQueryClient();
	const persona = usePersona();

	return useMutation({
		mutationFn: (id: string) => deleteNotification(persona, id),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: notificationsKeys.lists() });
			onSuccessCallback?.();
		},
	});
}
