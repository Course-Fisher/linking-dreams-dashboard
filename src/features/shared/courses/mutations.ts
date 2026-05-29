import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { coursesKeys } from "./constants";
import { createCourse, deleteCourse, updateCourse } from "./services";
import type { ICourse } from "./types";
import type { IUpdateCoursePayload } from "./schema";

export function useCreateCourse(onSuccessCallback?: (course: ICourse) => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createCourse,
    onSuccess: (course) => {
      queryClient.invalidateQueries({ queryKey: coursesKeys.lists() });
      onSuccessCallback?.(course);
    },
  });
}

export function useUpdateCourse(onSuccessCallback?: () => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: IUpdateCoursePayload }) =>
      updateCourse(id, data),
    onSuccess: ({ id, message }) => {
      queryClient.invalidateQueries({ queryKey: coursesKeys.lists() });
      queryClient.invalidateQueries({ queryKey: coursesKeys.detail(id) });
      onSuccessCallback?.();
      toast.success(message);
    },
  });
}

export function useDeleteCourse(onSuccessCallback?: () => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteCourse,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: coursesKeys.lists() });
      onSuccessCallback?.();
    },
  });
}
