import { useMutation, useQueryClient } from "@tanstack/react-query";
import { lessonsKeys } from "./constants";
import {
  createLesson,
  deleteLesson,
  reorderLessons,
  updateLesson,
} from "./services";

export function useCreateLesson(sectionId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: import("./schema").ICreateLessonPayload) =>
      createLesson(sectionId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: lessonsKeys.lists(sectionId) });
    },
  });
}

export function useUpdateLesson(sectionId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: import("./schema").IUpdateLessonPayload }) =>
      updateLesson(sectionId, id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: lessonsKeys.lists(sectionId) });
    },
  });
}

export function useDeleteLesson(sectionId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteLesson(sectionId, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: lessonsKeys.lists(sectionId) });
    },
  });
}

export function useReorderLessons(sectionId: string, onSuccessCallback?: () => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (orders: { id: number; order: number }[]) =>
      reorderLessons(sectionId, orders),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: lessonsKeys.lists(sectionId) });
      const previousData = queryClient.getQueryData(lessonsKeys.lists(sectionId));
      return { previousData };
    },
    onError: (_err, _orders, context) => {
      if (context?.previousData) {
        queryClient.setQueryData(lessonsKeys.lists(sectionId), context.previousData);
      }
    },
    onSuccess: () => {
      onSuccessCallback?.();
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: lessonsKeys.lists(sectionId) });
    },
  });
}
