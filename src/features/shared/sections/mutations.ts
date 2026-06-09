import { useMutation, useQueryClient } from "@tanstack/react-query";
import { coursesKeys } from "#/features/shared/courses/constants";
import { sectionsKeys } from "./constants";
import {
  createSection,
  deleteSection,
  reorderSections,
  updateSection,
} from "./services";

export function useCreateSection(courseId: string, onSuccessCallback?: () => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: import("./schema").ICreateSectionPayload) =>
      createSection(courseId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: sectionsKeys.lists(courseId) });
      queryClient.invalidateQueries({ queryKey: coursesKeys.detail(courseId) });
      onSuccessCallback?.();
    },
  });
}

export function useUpdateSection(courseId: string, onSuccessCallback?: () => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: import("./schema").IUpdateSectionPayload }) =>
      updateSection(courseId, id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: sectionsKeys.lists(courseId) });
      queryClient.invalidateQueries({ queryKey: coursesKeys.detail(courseId) });
      onSuccessCallback?.();
    },
  });
}

export function useDeleteSection(courseId: string, onSuccessCallback?: () => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteSection(courseId, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: sectionsKeys.lists(courseId) });
      queryClient.invalidateQueries({ queryKey: coursesKeys.detail(courseId) });
      onSuccessCallback?.();
    },
  });
}

export function useReorderSections(courseId: string, onSuccessCallback?: () => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (orders: { id: number; order: number }[]) =>
      reorderSections(courseId, orders),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: sectionsKeys.lists(courseId) });
      const previousData = queryClient.getQueryData(sectionsKeys.lists(courseId));
      return { previousData };
    },
    onError: (_err, _orders, context) => {
      if (context?.previousData) {
        queryClient.setQueryData(sectionsKeys.lists(courseId), context.previousData);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: coursesKeys.detail(courseId) });
      onSuccessCallback?.();
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: sectionsKeys.lists(courseId) });
    },
  });
}
