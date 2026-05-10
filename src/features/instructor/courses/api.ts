import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { axiosInstance } from "@/lib/api-client";
import type { ICreateCoursePayload, IUpdateCoursePayload } from "@/features/common/schemas/course";
import type { ICreateSectionPayload, IUpdateSectionPayload } from "@/features/common/schemas/section";
import type { ICreateLessonPayload, IUpdateLessonPayload } from "@/features/common/schemas/lesson";
import type { ICourse, ISection, ILesson } from "@/features/common/types";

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
      const response = await axiosInstance.patch<ISection>(`/instructors/sections/${id}`, data);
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
      await axiosInstance.delete(`/instructors/sections/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: instructorSectionsKeys.lists(courseId) });
    },
  });
}

export const instructorLessonsKeys = {
  all: ["instructor", "lessons"] as const,
  detail: (id: string) => [...instructorLessonsKeys.all, "detail", id] as const,
};

export function useCreateInstructorLesson(courseId: string, sectionId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: ICreateLessonPayload) => {
      const response = await axiosInstance.post<ILesson>(`/instructors/sections/${sectionId}/lessons`, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: instructorSectionsKeys.lists(courseId) });
    },
  });
}

export function useUpdateInstructorLesson(courseId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: IUpdateLessonPayload }) => {
      const response = await axiosInstance.patch<ILesson>(`/instructors/lessons/${id}`, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: instructorSectionsKeys.lists(courseId) });
    },
  });
}

export function useDeleteInstructorLesson(courseId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await axiosInstance.delete(`/instructors/lessons/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: instructorSectionsKeys.lists(courseId) });
    },
  });
}