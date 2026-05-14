import { queryOptions } from "@tanstack/react-query";
import { axiosInstance } from "@/lib/api-client";

export interface IAdminDashboardOverview {
  totalCourses: number;
  totalStudents: number;
  totalEnrollments: number;
  totalRevenue: string;
  publishedCourses: number;
  draftCourses: number;
  activeEnrollments: number;
  completedEnrollments: number;
}

export interface IAdminDashboardRevenue {
  total: string;
  byMonth: { month: string; amount: string }[];
  byCourse: { courseId: number; courseTitle: string; amount: string }[];
}

export const adminDashboardKeys = {
  all: ["admin", "dashboard"] as const,
  overview: () => [...adminDashboardKeys.all, "overview"] as const,
  revenue: (params?: Record<string, any>) => [...adminDashboardKeys.all, "revenue", params] as const,
};

export const getAdminDashboardOverviewOptions = () => {
  return queryOptions({
    queryKey: adminDashboardKeys.overview(),
    queryFn: async () => {
      const { data } = await axiosInstance.get<IAdminDashboardOverview>("/admin/dashboard/overview");
      return data;
    },
  });
};

export const getAdminDashboardRevenueOptions = (params?: { range?: string; from?: string; to?: string }) => {
  return queryOptions({
    queryKey: adminDashboardKeys.revenue(params),
    queryFn: async () => {
      const { data } = await axiosInstance.get<IAdminDashboardRevenue>("/admin/dashboard/revenue", { params });
      return data;
    },
  });
};