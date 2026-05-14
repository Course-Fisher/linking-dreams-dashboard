import type { IStudent, IWishlist, INotification } from "#/features/common/types";
import { axiosInstance } from "@/lib/api-client";
import { queryOptions } from "@tanstack/react-query";

import type { IPaginatedResponse } from "#/types";

export const instructorStudentsKeys = {
  all: ["instructor", "students"] as const,
  lists: (params?: Record<string, any>) => [...instructorStudentsKeys.all, "list", params] as const,
  dashboard: () => [...instructorStudentsKeys.all, "dashboard"] as const,
  dashboardList: (params?: Record<string, any>) => [...instructorStudentsKeys.dashboard(), "list", params] as const,
  wishlists: (params?: Record<string, any>) => [...instructorStudentsKeys.all, "wishlists", params] as const,
  notifications: (params?: Record<string, any>) => [...instructorStudentsKeys.all, "notifications", params] as const,
};

export const getInstructorDashboardStudentsOptions = (params?: { cursor?: string; limit?: number; search?: string }) => {
  return queryOptions({
    queryKey: instructorStudentsKeys.dashboardList(params),
    queryFn: async () => {
      const { data } = await axiosInstance.get<IPaginatedResponse<IStudent>>("/instructor/dashboard/students", { params });
      return data;
    },
  });
};

export const getInstructorStudentsOptions = (params?: { cursor?: string; limit?: number; search?: string }) => {
  return queryOptions({
    queryKey: instructorStudentsKeys.lists(params),
    queryFn: async () => {
      const { data } = await axiosInstance.get<IPaginatedResponse<IStudent>>("/students", { params });
      return data;
    },
  });
};

export const getInstructorWishlistsOptions = (params?: { cursor?: string; limit?: number }) => {
  return queryOptions({
    queryKey: instructorStudentsKeys.wishlists(params),
    queryFn: async () => {
      const { data } = await axiosInstance.get<IPaginatedResponse<IWishlist>>("/students/-/wishlists", { params });
      return data;
    },
  });
};

export const getInstructorNotificationsOptions = (params?: { cursor?: string; limit?: number; type?: string; isRead?: boolean }) => {
  return queryOptions({
    queryKey: instructorStudentsKeys.notifications(params),
    queryFn: async () => {
      const { data } = await axiosInstance.get<IPaginatedResponse<INotification>>("/notifications", { params });
      return data;
    },
  });
};
