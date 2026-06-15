import { axiosInstance } from "@/lib/api-client";
import type { ILesson } from "./types";
import type { CursorSearchPaginationParams, IPaginatedResponse } from "#/types";
import type { ICreateLessonPayload, IUpdateLessonPayload } from "./schema";

export async function fetchLessons(
  sectionId: string,
  params?: CursorSearchPaginationParams,
) {
  const { data } = await axiosInstance.get<IPaginatedResponse<ILesson>>(
    `/sections/${sectionId}/lessons`,
    { params },
  );
  return data;
}

export async function createLesson(sectionId: string, data: ICreateLessonPayload) {
  const response = await axiosInstance.post<ILesson>(
    `/sections/${sectionId}/lessons`,
    data,
  );
  return response.data;
}

export async function updateLesson(
  sectionId: string,
  id: string,
  data: IUpdateLessonPayload,
) {
  const response = await axiosInstance.patch<ILesson>(
    `/sections/${sectionId}/lessons/${id}`,
    data,
  );
  return response.data;
}

export async function deleteLesson(sectionId: string, id: string) {
  await axiosInstance.delete(`/sections/${sectionId}/lessons/${id}`);
}

export async function reorderLessons(
  sectionId: string,
  orders: { id: number; order: number }[],
) {
  const response = await axiosInstance.patch<{ success: boolean }>(
    `/sections/${sectionId}/lessons/reorder`,
    { orders },
  );
  return response.data;
}
