import type { IStudent } from "#/features/common/types";
import { axiosInstance } from "@/lib/api-client";
import { queryOptions } from "@tanstack/react-query";

export const instructorStudentsKeys = {
  all: ["instructor", "students"] as const,
  lists: () => [...instructorStudentsKeys.all, "list"] as const,
  dashboard: () => [...instructorStudentsKeys.all, "dashboard"] as const,
  dashboardList: (params?: Record<string, any>) => [...instructorStudentsKeys.dashboard(), "list", params] as const,
  wishlists: () => [...instructorStudentsKeys.all, "wishlists"] as const,
  notifications: () => [...instructorStudentsKeys.all, "notifications"] as const,
};

export const getInstructorDashboardStudentsOptions = (params?: { cursor?: string; limit?: number; search?: string }) => {
  return queryOptions({
    queryKey: instructorStudentsKeys.dashboardList(params),
    queryFn: async () => {
      const { data } = await axiosInstance.get<{ data: IStudent[]; pagination: { nextCursor: string | null; hasMore: boolean; total: number } }>("/instructor/dashboard/students", { params });
      return data;
    },
  });
};

export const getInstructorStudentsOptions = () => {
  return queryOptions({
    queryKey: instructorStudentsKeys.lists(),
    queryFn: async () => {
      const { data } = await axiosInstance.get<IStudent[]>("/students");
      return data;
    },
  });
};

export const getInstructorWishlistsOptions = () => {
  return queryOptions({
    queryKey: instructorStudentsKeys.wishlists(),
    queryFn: async () => {
      const { data } = await axiosInstance.get<any[]>("/students/-/wishlists");
      return data;
    },
  });
};

export const getInstructorNotificationsOptions = () => {
  return queryOptions({
    queryKey: instructorStudentsKeys.notifications(),
    queryFn: async () => {
      const { data } = await axiosInstance.get<any[]>("/notifications");
      return data;
    },
  });
};
