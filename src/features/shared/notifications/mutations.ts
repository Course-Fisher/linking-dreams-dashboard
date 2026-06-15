import { useMutation, useQueryClient } from "@tanstack/react-query";
import type {
	ICreateNotificationPayload,
	IUpdateNotificationPayload,
} from "./schema";
import { notificationsKeys } from "./constants";
import {
	createNotification,
	updateNotification,
	deleteNotification,
} from "./services";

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
		mutationFn: ({ id, data }: { id: string; data: IUpdateNotificationPayload }) =>
			updateNotification(id, data),
		onSuccess: () => {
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
