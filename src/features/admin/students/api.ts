import { queryOptions } from "@tanstack/react-query";
import { axiosInstance } from "@/lib/api-client";
import type { IStudent } from "#/features/common/types";

export const adminStudentsKeys = {
  all: ["admin", "students"] as const,
  lists: () => [...adminStudentsKeys.all, "list"] as const,
  dashboard: () => [...adminStudentsKeys.all, "dashboard"] as const,
  dashboardList: (params?: Record<string, any>) => [...adminStudentsKeys.dashboard(), "list", params] as const,
};

export const getAdminDashboardStudentsOptions = (params?: { cursor?: string; limit?: number; search?: string }) => {
  return queryOptions({
    queryKey: adminStudentsKeys.dashboardList(params),
    queryFn: async () => {
      const { data } = await axiosInstance.get<{ data: IStudent[]; pagination: { nextCursor: string | null; hasMore: boolean; total: number } }>("/admin/dashboard/students", { params });
      return data;
    },
  });
};

export const getAdminStudentsOptions = () => {
  return queryOptions({
    queryKey: adminStudentsKeys.lists(),
    queryFn: async () => {
      const { data } = await axiosInstance.get<IStudent[]>("/students");
      return data;
    },
  });
};


