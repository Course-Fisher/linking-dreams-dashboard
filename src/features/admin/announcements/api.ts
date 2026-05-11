import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { axiosInstance } from "@/lib/api-client";
import type { ICreateAnnouncementPayload, IUpdateAnnouncementPayload } from "#/features/common/schemas/announcement";
import type { IAnnouncement } from "#/features/common/types";

export const adminAnnouncementsKeys = {
  all: ["admin", "announcements"] as const,
  lists: (courseId: string) => [...adminAnnouncementsKeys.all, "list", courseId] as const,
  detail: (id: string) => [...adminAnnouncementsKeys.all, "detail", id] as const,
};

export const getAdminCourseAnnouncementsOptions = (courseId: string) => {
  return queryOptions({
    queryKey: adminAnnouncementsKeys.lists(courseId),
    queryFn: async () => {
      const { data } = await axiosInstance.get<IAnnouncement[]>(`/courses/${courseId}/announcements`);
      return data;
    },
  });
};

export function useCreateAdminAnnouncement(courseId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: ICreateAnnouncementPayload) => {
      const response = await axiosInstance.post<IAnnouncement>(`/courses/${courseId}/announcements`, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminAnnouncementsKeys.lists(courseId) });
    },
  });
}

export function useUpdateAdminAnnouncement() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: IUpdateAnnouncementPayload }) => {
      const response = await axiosInstance.patch<IAnnouncement>(`/announcements/${id}`, data);
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: adminAnnouncementsKeys.detail(data.id) });
    },
  });
}

export function useDeleteAdminAnnouncement(courseId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await axiosInstance.delete(`/announcements/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminAnnouncementsKeys.lists(courseId) });
    },
  });
}


