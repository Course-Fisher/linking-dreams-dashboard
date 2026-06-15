import { axiosInstance } from "@/lib/api-client";
import type { ISection } from "./types";
import type { CursorSearchPaginationParams, IPaginatedResponse } from "#/types";
import type { ICreateSectionPayload, IUpdateSectionPayload } from "./schema";

export async function fetchSections(
  courseId: string,
  params?: CursorSearchPaginationParams,
) {
  const { data } = await axiosInstance.get<IPaginatedResponse<ISection>>(
    `/courses/${courseId}/sections`,
    { params },
  );
  return data;
}

export async function createSection(courseId: string, data: ICreateSectionPayload) {
  const response = await axiosInstance.post<ISection>(
    `/courses/${courseId}/sections`,
    data,
  );
  return response.data;
}

export async function updateSection(
  courseId: string,
  id: string,
  data: IUpdateSectionPayload,
) {
  const response = await axiosInstance.patch<ISection>(
    `/courses/${courseId}/sections/${id}`,
    data,
  );
  return response.data;
}

export async function deleteSection(courseId: string, id: string) {
  await axiosInstance.delete(`/courses/${courseId}/sections/${id}`);
}

export async function reorderSections(
  courseId: string,
  orders: { id: number; order: number }[],
) {
  const response = await axiosInstance.patch<{ success: boolean }>(
    `/courses/${courseId}/sections/reorder`,
    { orders },
  );
  return response.data;
}
