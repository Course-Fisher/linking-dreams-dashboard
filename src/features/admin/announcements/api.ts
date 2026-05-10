import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { axiosInstance } from "@/lib/api-client";
import type { ICreateAnnouncementPayload, IUpdateAnnouncementPayload } from "@/features/common/schemas/announcement";
import type { IAnnouncement } from "@/components/common/types";

export const adminAnnouncementsKeys = {
  all: ["admin", "announcements"] as const,
  lists: () => [...adminAnnouncementsKeys.all, "list"] as const,
  detail: (id: string) => [...adminAnnouncementsKeys.all, "detail", id] as const,
};

export const getAdminAnnouncementsOptions = () => {
  return queryOptions({
    queryKey: adminAnnouncementsKeys.lists(),
    queryFn: async () => {
      const { data } = await axiosInstance.get<IAnnouncement[]>("/admin/announcements");
      return data;
    },
  });
};

export function useCreateAdminAnnouncement() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: ICreateAnnouncementPayload) => {
      const response = await axiosInstance.post<IAnnouncement>("/admin/announcements", data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminAnnouncementsKeys.lists() });
    },
  });
}

export function useUpdateAdminAnnouncement() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: IUpdateAnnouncementPayload }) => {
      const response = await axiosInstance.patch<IAnnouncement>(`/admin/announcements/${id}`, data);
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: adminAnnouncementsKeys.lists() });
      queryClient.invalidateQueries({ queryKey: adminAnnouncementsKeys.detail(data.id) });
    },
  });
}

export function useDeleteAdminAnnouncement() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await axiosInstance.delete(`/admin/announcements/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminAnnouncementsKeys.lists() });
    },
  });
}


