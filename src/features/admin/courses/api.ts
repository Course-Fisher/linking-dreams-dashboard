import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { axiosInstance } from "@/lib/api-client";
import type { IUpdateCoursePayload, ICreateCoursePayload } from "#/features/common/schemas/course";
import type { ICourse } from "#/features/common/types";

export const adminCoursesKeys = {
  all: ["admin", "courses"] as const,
  lists: () => [...adminCoursesKeys.all, "list"] as const,
  list: (params?: Record<string, any>) => [...adminCoursesKeys.lists(), params] as const,
  dashboard: () => [...adminCoursesKeys.all, "dashboard"] as const,
  dashboardList: (params?: Record<string, any>) => [...adminCoursesKeys.dashboard(), "list", params] as const,
  details: () => [...adminCoursesKeys.all, "detail"] as const,
  detail: (id: string) => [...adminCoursesKeys.details(), id] as const,
};

export const getAdminDashboardCoursesOptions = (params?: { cursor?: string; limit?: number; search?: string; isPublished?: boolean }) => {
  return queryOptions({
    queryKey: adminCoursesKeys.dashboardList(params),
    queryFn: async () => {
      const { data } = await axiosInstance.get<{ data: ICourse[]; pagination: { nextCursor: string | null; hasMore: boolean; total: number } }>("/admin/dashboard/courses", { params });
      return data;
    },
  });
};

export const getAdminCoursesOptions = () => {
  return queryOptions({
    queryKey: adminCoursesKeys.lists(),
    queryFn: async () => {
      const { data } = await axiosInstance.get<ICourse[]>("/courses");
      return data;
    },
  });
};

export const getAdminCourseOptions = (id: string) => {
  return queryOptions({
    queryKey: adminCoursesKeys.detail(id),
    queryFn: async () => {
      const { data } = await axiosInstance.get<ICourse>(`/courses/${id}`);
      return data;
    },
  });
};

export function useCreateAdminCourse() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: ICreateCoursePayload) => {
      const response = await axiosInstance.post<ICourse>("/courses", data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminCoursesKeys.lists() });
      queryClient.invalidateQueries({ queryKey: adminCoursesKeys.dashboardList() });
    },
  });
}

export function useUpdateAdminCourse() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: IUpdateCoursePayload }) => {
      const response = await axiosInstance.patch<ICourse>(`/courses/${id}`, data);
      return response.data;
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: adminCoursesKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: adminCoursesKeys.lists() });
      queryClient.invalidateQueries({ queryKey: adminCoursesKeys.dashboardList() });
    },
  });
}

export function useDeleteAdminCourse() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await axiosInstance.delete(`/courses/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminCoursesKeys.lists() });
      queryClient.invalidateQueries({ queryKey: adminCoursesKeys.dashboardList() });
    },
  });
}



