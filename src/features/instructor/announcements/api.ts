import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { axiosInstance } from "@/lib/api-client";
import type { ICreateAnnouncementPayload, IUpdateAnnouncementPayload } from "#/features/common/schemas/announcement";
import type { IAnnouncement } from "#/features/common/types";

export const instructorAnnouncementsKeys = {
  all: ["instructor", "announcements"] as const,
  lists: (courseId: string) => [...instructorAnnouncementsKeys.all, "list", courseId] as const,
  detail: (id: string) => [...instructorAnnouncementsKeys.all, "detail", id] as const,
};

export const getInstructorCourseAnnouncementsOptions = (courseId: string) => {
  return queryOptions({
    queryKey: instructorAnnouncementsKeys.lists(courseId),
    queryFn: async () => {
      const { data } = await axiosInstance.get<IAnnouncement[]>(`/courses/${courseId}/announcements`);
      return data;
    },
  });
};

export function useCreateInstructorAnnouncement(courseId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: ICreateAnnouncementPayload) => {
      const response = await axiosInstance.post<IAnnouncement>(`/courses/${courseId}/announcements`, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: instructorAnnouncementsKeys.lists(courseId) });
    },
  });
}

export function useUpdateInstructorAnnouncement() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: IUpdateAnnouncementPayload }) => {
      const response = await axiosInstance.patch<IAnnouncement>(`/announcements/${id}`, data);
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: instructorAnnouncementsKeys.detail(data.id) });
    },
  });
}

export function useDeleteInstructorAnnouncement(courseId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await axiosInstance.delete(`/announcements/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: instructorAnnouncementsKeys.lists(courseId) });
    },
  });
}


