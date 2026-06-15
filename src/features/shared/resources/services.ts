import { axiosInstance } from "@/lib/api-client";
import type { IResource } from "./types";
import type { CursorPaginationParams, IPaginatedResponse } from "#/types";
import type { ICreateResourcePayload, IUpdateResourcePayload } from "./schema";

export async function fetchResources(
  courseId: string,
  params?: CursorPaginationParams,
) {
  const { data } = await axiosInstance.get<IPaginatedResponse<IResource>>(
    `/courses/${courseId}/resources`,
    { params },
  );
  return data;
}

export async function createResource(courseId: string, data: ICreateResourcePayload) {
  const response = await axiosInstance.post<IResource>(
    `/courses/${courseId}/resources`,
    data,
  );
  return response.data;
}

export async function updateResource(id: string, data: IUpdateResourcePayload) {
  const response = await axiosInstance.patch<IResource>(`/resources/${id}`, data);
  return response.data;
}

export async function deleteResource(id: string) {
  await axiosInstance.delete(`/resources/${id}`);
}

export async function reorderResources(
  courseId: string,
  orders: { id: number; order: number }[],
) {
  const response = await axiosInstance.patch<{ success: boolean }>(
    `/courses/${courseId}/resources/reorder`,
    { orders },
  );
  return response.data;
}
