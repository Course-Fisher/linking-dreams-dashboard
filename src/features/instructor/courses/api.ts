import type { ICreateCoursePayload, IUpdateCoursePayload } from "#/features/common/schemas/course";
import type { ICreateLessonPayload, IUpdateLessonPayload } from "#/features/common/schemas/lesson";
import type { ICreateSectionPayload, IUpdateSectionPayload } from "#/features/common/schemas/section";
import type { ICourse, ILesson, ISection } from "#/features/common/types";
import { axiosInstance } from "@/lib/api-client";
import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";

export const instructorCoursesKeys = {
  all: ["instructor", "courses"] as const,
  lists: () => [...instructorCoursesKeys.all, "list"] as const,
  detail: (id: string) => [...instructorCoursesKeys.all, "detail", id] as const,
};

export const getInstructorCoursesOptions = () => {
  return queryOptions({
    queryKey: instructorCoursesKeys.lists(),
    queryFn: async () => {
      const { data } = await axiosInstance.get<ICourse[]>("/instructors/courses");
      return data;
    },
  });
};

export function useCreateInstructorCourse() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: ICreateCoursePayload) => {
      const response = await axiosInstance.post<ICourse>("/instructors/courses", data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: instructorCoursesKeys.lists() });
    },
  });
}

export function useUpdateInstructorCourse() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: IUpdateCoursePayload }) => {
      const response = await axiosInstance.patch<ICourse>(`/instructors/courses/${id}`, data);
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: instructorCoursesKeys.lists() });
      queryClient.invalidateQueries({ queryKey: instructorCoursesKeys.detail(data.id) });
    },
  });
}

export function useDeleteInstructorCourse() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await axiosInstance.delete(`/instructors/courses/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: instructorCoursesKeys.lists() });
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
      const { data } = await axiosInstance.get<ISection[]>(`/instructors/courses/${courseId}/sections`);
      return data;
    },
  });
};

export function useCreateInstructorSection(courseId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: ICreateSectionPayload) => {
      const response = await axiosInstance.post<ISection>(`/instructors/courses/${courseId}/sections`, data);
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
      const response = await axiosInstance.patch<ISection>(`/instructors/courses/${courseId}/sections/${id}`, data);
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
      await axiosInstance.delete(`/instructors/courses/${courseId}/sections/${id}`);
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

export const getInstructorLessonsOptions = (courseId: string, sectionId: string) => {
  return queryOptions({
    queryKey: instructorLessonsKeys.lists(courseId, sectionId),
    queryFn: async () => {
      const { data } = await axiosInstance.get<ILesson[]>(`/instructors/courses/${courseId}/sections/${sectionId}/lessons`);
      return data;
    },
  });
};

export function useCreateInstructorLesson(courseId: string, sectionId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: ICreateLessonPayload) => {
      const response = await axiosInstance.post<ILesson>(`/instructors/courses/${courseId}/sections/${sectionId}/lessons`, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: instructorLessonsKeys.lists(courseId, sectionId) });
    },
  });
}

export function useUpdateInstructorLesson(courseId: string, sectionId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: IUpdateLessonPayload }) => {
      const response = await axiosInstance.patch<ILesson>(`/instructors/courses/${courseId}/sections/${sectionId}/lessons/${id}`, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: instructorSectionsKeys.lists(courseId) });
    },
  });
}

export function useDeleteInstructorLesson(courseId: string, sectionId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await axiosInstance.delete(`/instructors/courses/${courseId}/sections/${sectionId}/lessons/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: instructorSectionsKeys.lists(courseId) });
    },
  });
}

export const instructorReviewsKeys = {
  all: ["instructor", "reviews"] as const,
  lists: () => [...instructorReviewsKeys.all, "list"] as const,
};

export const getInstructorReviewsOptions = () => {
  return queryOptions({
    queryKey: instructorReviewsKeys.lists(),
    queryFn: async () => {
      const { data } = await axiosInstance.get<any[]>("/instructors/courses/reviews");
      return data;
    },
  });
};