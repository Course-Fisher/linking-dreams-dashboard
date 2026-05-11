import { queryOptions } from "@tanstack/react-query";
import { axiosInstance } from "@/lib/api-client";
import type { IEnrollment } from "#/features/common/types";

export const instructorEnrollmentsKeys = {
  all: ["instructor", "enrollments"] as const,
  lists: () => [...instructorEnrollmentsKeys.all, "list"] as const,
  dashboard: () => [...instructorEnrollmentsKeys.all, "dashboard"] as const,
  dashboardList: (params?: Record<string, any>) => [...instructorEnrollmentsKeys.dashboard(), "list", params] as const,
};

export const getInstructorDashboardEnrollmentsOptions = (params?: { cursor?: string; limit?: number; status?: string }) => {
  return queryOptions({
    queryKey: instructorEnrollmentsKeys.dashboardList(params),
    queryFn: async () => {
      const { data } = await axiosInstance.get<{ data: IEnrollment[]; pagination: { nextCursor: string | null; hasMore: boolean; total: number } }>("/instructor/dashboard/enrollments", { params });
      return data;
    },
  });
};

export const getInstructorCourseEnrollmentsOptions = (courseId: string) => {
  return queryOptions({
    queryKey: [...instructorEnrollmentsKeys.lists(), "course", courseId],
    queryFn: async () => {
      const { data } = await axiosInstance.get<IEnrollment[]>(`/enrollments/courses/${courseId}`);
      return data;
    },
  });
};

export const getInstructorEnrollmentsOptions = () => {
  return queryOptions({
    queryKey: instructorEnrollmentsKeys.lists(),
    queryFn: async () => {
      const { data } = await axiosInstance.get<IEnrollment[]>("/enrollments");
      return data;
    },
  });
};

