import { queryOptions } from "@tanstack/react-query";
import { axiosInstance } from "@/lib/api-client";

export interface IInstructorDashboardOverview {
  totalCourses: number;
  totalStudents: number;
  totalEnrollments: number;
  totalRevenue: string;
  publishedCourses: number;
  draftCourses: number;
  activeEnrollments: number;
  completedEnrollments: number;
  averageRating: string;
}

export interface IInstructorDashboardRevenue {
  total: string;
  byMonth: { month: string; amount: string }[];
  byCourse: { courseId: number; courseTitle: string; amount: string }[];
}

export const instructorDashboardKeys = {
  all: ["instructor", "dashboard"] as const,
  overview: () => [...instructorDashboardKeys.all, "overview"] as const,
  revenue: (params?: Record<string, any>) => [...instructorDashboardKeys.all, "revenue", params] as const,
};

export const getInstructorDashboardOverviewOptions = () => {
  return queryOptions({
    queryKey: instructorDashboardKeys.overview(),
    queryFn: async () => {
      const { data } = await axiosInstance.get<IInstructorDashboardOverview>("/instructor/dashboard/overview");
      return data;
    },
  });
};

export const getInstructorDashboardRevenueOptions = (params?: { range?: string; from?: string; to?: string }) => {
  return queryOptions({
    queryKey: instructorDashboardKeys.revenue(params),
    queryFn: async () => {
      const { data } = await axiosInstance.get<IInstructorDashboardRevenue>("/instructor/dashboard/revenue", { params });
      return data;
    },
  });
};