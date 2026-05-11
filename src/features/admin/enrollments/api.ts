import { queryOptions } from "@tanstack/react-query";
import { axiosInstance } from "@/lib/api-client";
import type { IEnrollment } from "#/features/common/types";

export const adminEnrollmentsKeys = {
  all: ["admin", "enrollments"] as const,
  lists: () => [...adminEnrollmentsKeys.all, "list"] as const,
  dashboard: () => [...adminEnrollmentsKeys.all, "dashboard"] as const,
  dashboardList: (params?: Record<string, any>) => [...adminEnrollmentsKeys.dashboard(), "list", params] as const,
};

export const getAdminDashboardEnrollmentsOptions = (params?: { cursor?: string; limit?: number; status?: string }) => {
  return queryOptions({
    queryKey: adminEnrollmentsKeys.dashboardList(params),
    queryFn: async () => {
      const { data } = await axiosInstance.get<{ data: IEnrollment[]; pagination: { nextCursor: string | null; hasMore: boolean; total: number } }>("/admin/dashboard/enrollments", { params });
      return data;
    },
  });
};

export const getAdminEnrollmentsOptions = () => {
  return queryOptions({
    queryKey: adminEnrollmentsKeys.lists(),
    queryFn: async () => {
      const { data } = await axiosInstance.get<IEnrollment[]>("/enrollments");
      return data;
    },
  });
};

export const getAdminCourseEnrollmentsOptions = (courseId: string) => {
  return queryOptions({
    queryKey: [...adminEnrollmentsKeys.lists(), "course", courseId],
    queryFn: async () => {
      const { data } = await axiosInstance.get<IEnrollment[]>(`/enrollments/courses/${courseId}`);
      return data;
    },
  });
};

