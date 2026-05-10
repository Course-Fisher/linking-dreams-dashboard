import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { axiosInstance } from "@/lib/api-client";
import type { ICreateAnnouncementPayload, IUpdateAnnouncementPayload } from "@/features/common/schemas/announcement";
import type { IAnnouncement } from "@/components/common/types";

export const instructorAnnouncementsKeys = {
  all: ["instructor", "announcements"] as const,
  lists: () => [...instructorAnnouncementsKeys.all, "list"] as const,
  detail: (id: string) => [...instructorAnnouncementsKeys.all, "detail", id] as const,
};

export const getInstructorAnnouncementsOptions = () => {
  return queryOptions({
    queryKey: instructorAnnouncementsKeys.lists(),
    queryFn: async () => {
      const { data } = await axiosInstance.get<IAnnouncement[]>("/instructors/announcements");
      return data;
    },
  });
};

export function useCreateInstructorAnnouncement() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: ICreateAnnouncementPayload) => {
      const response = await axiosInstance.post<IAnnouncement>("/instructors/announcements", data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: instructorAnnouncementsKeys.lists() });
    },
  });
}

export function useUpdateInstructorAnnouncement() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: IUpdateAnnouncementPayload }) => {
      const response = await axiosInstance.patch<IAnnouncement>(`/instructors/announcements/${id}`, data);
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: instructorAnnouncementsKeys.lists() });
      queryClient.invalidateQueries({ queryKey: instructorAnnouncementsKeys.detail(data.id) });
    },
  });
}

export function useDeleteInstructorAnnouncement() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await axiosInstance.delete(`/instructors/announcements/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: instructorAnnouncementsKeys.lists() });
    },
  });
}


