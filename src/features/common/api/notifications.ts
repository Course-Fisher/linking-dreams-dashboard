import {
	queryOptions,
	useMutation,
	useQueryClient,
} from "@tanstack/react-query";
import type {
	ICreateNotificationPayload,
	IUpdateNotificationPayload,
} from "#/features/common/schemas/notification";
import type { INotification } from "#/features/common/types";
import type { IPaginatedResponse } from "#/types";
import { axiosInstance } from "@/lib/api-client";
import type { AxiosError } from "axios";
import { toast } from "sonner";

export const notificationsKeys = {
	all: ["notifications"] as const,
	lists: (params?: Record<string, unknown>) =>
		[...notificationsKeys.all, "list", params] as const,
	unreadCount: () => [...notificationsKeys.all, "unread"] as const,
	detail: (id: string) => [...notificationsKeys.all, "detail", id] as const,
};

export const getNotificationsOptions = (params?: {
	cursor?: string;
	limit?: number;
	type?: string;
	isRead?: boolean;
}) => {
	return queryOptions({
		queryKey: notificationsKeys.lists(params),
		queryFn: async () => {
			const { data } = await axiosInstance.get<
				IPaginatedResponse<INotification>
			>("/notifications", { params });
			return data;
		},
	});
};

export const getUnreadNotificationsCountOptions = () => {
	return queryOptions({
		queryKey: notificationsKeys.unreadCount(),
		queryFn: async () => {
			const { data } = await axiosInstance.get<{ unreadCount: number }>(
				"/notifications/unread",
			);
			return data;
		},
	});
};

export function useCreateNotification() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async (data: ICreateNotificationPayload) => {
			const response = await axiosInstance.post<INotification>(
				"/notifications",
				data,
			);
			return response.data;
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: notificationsKeys.lists() });
		},
		onError: (error: AxiosError<{ message: string }>) => {
			toast.error(error.response?.data.message || "Failed to create notification");
		},
	});
}

export function useUpdateNotification() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async ({
			id,
			data,
		}: {
			id: string;
			data: IUpdateNotificationPayload;
		}) => {
			const response = await axiosInstance.patch<INotification>(
				`/notifications/${id}`,
				data,
			);
			return response.data;
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: notificationsKeys.lists() });
		},
		onError: (error: AxiosError<{ message: string }>) => {
			toast.error(error.response?.data.message || "Failed to update notification");
		},
	});
}

export function useDeleteNotification() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async (id: string) => {
			await axiosInstance.delete(`/notifications/${id}`);
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: notificationsKeys.lists() });
		},
		onError: (error: AxiosError<{ message: string }>) => {
			toast.error(error.response?.data.message || "Failed to delete notification");
		},
	});
}
