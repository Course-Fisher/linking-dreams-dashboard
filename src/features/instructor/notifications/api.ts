import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { axiosInstance } from "@/lib/api-client";
import type { ICreateNotificationPayload, IUpdateNotificationPayload } from "@/features/common/schemas/notification";
import type { INotification } from "@/features/common/types";

export const instructorNotificationsKeys = {
  all: ["instructor", "notifications"] as const,
  lists: () => [...instructorNotificationsKeys.all, "list"] as const,
};

export const getInstructorNotificationsOptions = () => {
  return queryOptions({
    queryKey: instructorNotificationsKeys.lists(),
    queryFn: async () => {
      const { data } = await axiosInstance.get<INotification[]>("/instructors/notifications");
      return data;
    },
  });
};

export function useCreateInstructorNotification() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: ICreateNotificationPayload) => {
      const response = await axiosInstance.post<INotification>("/instructors/notifications", data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: instructorNotificationsKeys.lists() });
    },
  });
}

export function useUpdateInstructorNotification() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: IUpdateNotificationPayload }) => {
      const response = await axiosInstance.patch<INotification>(`/instructors/notifications/${id}`, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: instructorNotificationsKeys.lists() });
    },
  });
}

export function useDeleteInstructorNotification() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await axiosInstance.delete(`/instructors/notifications/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: instructorNotificationsKeys.lists() });
    },
  });
}
