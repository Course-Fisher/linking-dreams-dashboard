import type { ICreateCoursePayload, IUpdateCoursePayload } from "#/features/common/schemas/course";
import type { ICreateLessonPayload, IUpdateLessonPayload } from "#/features/common/schemas/lesson";
import type { ICreateSectionPayload, IUpdateSectionPayload } from "#/features/common/schemas/section";
import type { ICourse, ILesson, ISection } from "#/features/common/types";
import { axiosInstance } from "@/lib/api-client";
import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";

export const instructorCoursesKeys = {
  all: ["instructor", "courses"] as const,
  lists: () => [...instructorCoursesKeys.all, "list"] as const,
  dashboard: () => [...instructorCoursesKeys.all, "dashboard"] as const,
  dashboardList: (params?: Record<string, any>) => [...instructorCoursesKeys.dashboard(), "list", params] as const,
  detail: (id: string) => [...instructorCoursesKeys.all, "detail", id] as const,
};

export const getInstructorDashboardCoursesOptions = (params?: { cursor?: string; limit?: number; search?: string; isPublished?: boolean }) => {
  return queryOptions({
    queryKey: instructorCoursesKeys.dashboardList(params),
    queryFn: async () => {
      const { data } = await axiosInstance.get<{ data: ICourse[]; pagination: { nextCursor: string | null; hasMore: boolean; total: number } }>("/instructor/dashboard/courses", { params });
      return data;
    },
  });
};

export const getInstructorCoursesOptions = () => {
  return queryOptions({
    queryKey: instructorCoursesKeys.lists(),
    queryFn: async () => {
      const { data } = await axiosInstance.get<ICourse[]>("/courses");
      return data;
    },
  });
};

export function useCreateInstructorCourse() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: ICreateCoursePayload) => {
      const response = await axiosInstance.post<ICourse>("/courses", data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: instructorCoursesKeys.lists() });
      queryClient.invalidateQueries({ queryKey: instructorCoursesKeys.dashboardList() });
    },
  });
}

export function useUpdateInstructorCourse() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: IUpdateCoursePayload }) => {
      const response = await axiosInstance.patch<ICourse>(`/courses/${id}`, data);
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: instructorCoursesKeys.lists() });
      queryClient.invalidateQueries({ queryKey: instructorCoursesKeys.dashboardList() });
      queryClient.invalidateQueries({ queryKey: instructorCoursesKeys.detail(data.id) });
    },
  });
}

export function useDeleteInstructorCourse() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await axiosInstance.delete(`/courses/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: instructorCoursesKeys.lists() });
      queryClient.invalidateQueries({ queryKey: instructorCoursesKeys.dashboardList() });
    },
  });
}

export const instructorSectionsKeys = {
  all: ["instructor", "sections"] as const,
  lists: (courseId: string) => [...instructorSectionsKeys.all, "list", courseId] as const,
};

export const getInstructorSectionsOptions = (courseId: string) => {
  return queryOptions({
    queryKey: instructorSectionsKeys.lists(courseId),
    queryFn: async () => {
      const { data } = await axiosInstance.get<ISection[]>(`/courses/${courseId}/sections`);
      return data;
    },
  });
};

export function useCreateInstructorSection(courseId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: ICreateSectionPayload) => {
      const response = await axiosInstance.post<ISection>(`/courses/${courseId}/sections`, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: instructorSectionsKeys.lists(courseId) });
    },
  });
}

export function useUpdateInstructorSection(courseId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: IUpdateSectionPayload }) => {
      const response = await axiosInstance.patch<ISection>(`/sections/${id}`, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: instructorSectionsKeys.lists(courseId) });
    },
  });
}

export function useDeleteInstructorSection(courseId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await axiosInstance.delete(`/sections/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: instructorSectionsKeys.lists(courseId) });
    },
  });
}

export const instructorLessonsKeys = {
  all: ["instructor", "lessons"] as const,
  lists: (courseId: string, sectionId: string) => [...instructorLessonsKeys.all, "list", courseId, sectionId] as const,
  detail: (id: string) => [...instructorLessonsKeys.all, "detail", id] as const,
};

export const getInstructorLessonsOptions = (sectionId: string) => {
  return queryOptions({
    queryKey: instructorLessonsKeys.lists("", sectionId),
    queryFn: async () => {
      const { data } = await axiosInstance.get<ILesson[]>(`/sections/${sectionId}/lessons`);
      return data;
    },
  });
};

export function useCreateInstructorLesson(sectionId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: ICreateLessonPayload) => {
      const response = await axiosInstance.post<ILesson>(`/sections/${sectionId}/lessons`, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: instructorLessonsKeys.lists("", sectionId) });
    },
  });
}

export function useUpdateInstructorLesson() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: IUpdateLessonPayload }) => {
      const response = await axiosInstance.patch<ILesson>(`/lessons/${id}`, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: instructorLessonsKeys.detail("") });
    },
  });
}

export function useDeleteInstructorLesson() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await axiosInstance.delete(`/lessons/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: instructorLessonsKeys.detail("") });
    },
  });
}

export const instructorReviewsKeys = {
  all: ["instructor", "reviews"] as const,
  lists: (courseId: string) => [...instructorReviewsKeys.all, "list", courseId] as const,
};

export const getInstructorCourseReviewsOptions = (courseId: string) => {
  return queryOptions({
    queryKey: instructorReviewsKeys.lists(courseId),
    queryFn: async () => {
      const { data } = await axiosInstance.get<any[]>(`/courses/${courseId}/reviews`);
      return data;
    },
  });
};

export const getInstructorReviewsOptions = () => {
  return queryOptions({
    queryKey: instructorReviewsKeys.lists("all"),
    queryFn: async () => {
      const { data } = await axiosInstance.get<any[]>("/courses/-/reviews");
      return data;
    },
  });
};