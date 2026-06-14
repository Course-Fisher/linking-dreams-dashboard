import { axiosInstance } from "@/lib/api-client";
import type { ICourse } from "./types";
import type { IPaginatedResponse } from "#/types";
import type { ICreateCoursePayload, IUpdateCoursePayload } from "./schema";

export async function fetchCourses(params?: {
  limit?: number;
  search?: string;
  isPublished?: boolean;
  page?: number;
}) {
  const { data } = await axiosInstance.get<IPaginatedResponse<ICourse>>(
    "/courses",
    { params: { ...params, limit: params?.limit ?? 10 } },
  );
  return data;
}

export async function fetchCourse(id: string) {
  const { data } = await axiosInstance.get<ICourse>(`/courses/${id}`);
  return data;
}

export async function fetchAdminDashboardCourses(params?: {
  cursor?: string;
  limit?: number;
  search?: string;
  isPublished?: boolean;
}) {
  const { data } = await axiosInstance.get<IPaginatedResponse<ICourse>>(
    "/admin/dashboard/courses",
    { params },
  );
  return data;
}

export async function fetchInstructorDashboardCourses(params?: {
  cursor?: string;
  limit?: number;
  search?: string;
  isPublished?: boolean;
}) {
  const { data } = await axiosInstance.get<IPaginatedResponse<ICourse>>(
    "/instructor/dashboard/courses",
    { params },
  );
  return data;
}

export async function createCourse(data: ICreateCoursePayload) {
  const response = await axiosInstance.post<ICourse>("/courses", data);
  return response.data;
}

export async function updateCourse(id: string, data: IUpdateCoursePayload) {
  const response = await axiosInstance.patch<{ id: string; message: string }>(
    `/courses/${id}`,
    data,
  );
  return response.data;
}

export async function deleteCourse(id: string) {
  await axiosInstance.delete(`/courses/${id}`);
}
