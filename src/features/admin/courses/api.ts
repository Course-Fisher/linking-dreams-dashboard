import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { axiosInstance } from "@/lib/api-client";
import type { IUpdateCoursePayload } from "@/features/common/schemas/course";
import type { ICourse } from "@/components/common/types";

export const adminCoursesKeys = {
  all: ["admin", "courses"] as const,
  lists: () => [...adminCoursesKeys.all, "list"] as const,
  list: (params?: Record<string, any>) => [...adminCoursesKeys.lists(), params] as const,
  details: () => [...adminCoursesKeys.all, "detail"] as const,
  detail: (id: string) => [...adminCoursesKeys.details(), id] as const,
};

export const getAdminCoursesOptions = () => {
  return queryOptions({
    queryKey: adminCoursesKeys.lists(),
    queryFn: async () => {
      const { data } = await axiosInstance.get<ICourse[]>("/admin/courses");
      return data;
    },
  });
};

export const getAdminCourseOptions = (id: string) => {
  return queryOptions({
    queryKey: adminCoursesKeys.detail(id),
    queryFn: async () => {
      const { data } = await axiosInstance.get<ICourse>(`/admin/courses/${id}`);
      return data;
    },
  });
};

export function useUpdateAdminCourse() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: IUpdateCoursePayload }) => {
      const response = await axiosInstance.patch<ICourse>(`/admin/courses/${id}`, data);
      return response.data;
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: adminCoursesKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: adminCoursesKeys.lists() });
    },
  });
}

export function useDeleteAdminCourse() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await axiosInstance.delete(`/admin/courses/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminCoursesKeys.lists() });
    },
  });
}



