import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { axiosInstance } from "@/lib/api-client";
import type { ICreateNotificationPayload, IUpdateNotificationPayload } from "@/features/common/schemas/notification";
import type { INotification } from "@/features/common/types";

export const adminNotificationsKeys = {
  all: ["admin", "notifications"] as const,
  lists: () => [...adminNotificationsKeys.all, "list"] as const,
};

export const getAdminNotificationsOptions = () => {
  return queryOptions({
    queryKey: adminNotificationsKeys.lists(),
    queryFn: async () => {
      const { data } = await axiosInstance.get<INotification[]>("/admin/notifications");
      return data;
    },
  });
};

export function useCreateAdminNotification() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: ICreateNotificationPayload) => {
      const response = await axiosInstance.post<INotification>("/admin/notifications", data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminNotificationsKeys.lists() });
    },
  });
}

export function useUpdateAdminNotification() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: IUpdateNotificationPayload }) => {
      const response = await axiosInstance.patch<INotification>(`/admin/notifications/${id}`, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminNotificationsKeys.lists() });
    },
  });
}

export function useDeleteAdminNotification() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await axiosInstance.delete(`/admin/notifications/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminNotificationsKeys.lists() });
    },
  });
}
