import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { coursesKeys } from "./constants";
import type { ICreateCoursePayload, IUpdateCoursePayload } from "./schema";
import { createCourse, deleteCourse, updateCourse } from "./services";
import type { ICourse } from "./types";

export function useCreateCourse(onSuccessCallback?: (course: ICourse) => void) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data: ICreateCoursePayload) => createCourse(data),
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
		onMutate: async ({ id, data }) => {
			await queryClient.cancelQueries({ queryKey: coursesKeys.detail(id) });
			const previous = queryClient.getQueryData<ICourse>(
				coursesKeys.detail(id),
			);
			if (previous) {
				queryClient.setQueryData<ICourse>(coursesKeys.detail(id), {
					...previous,
					...data,
				} as ICourse);
			}
			return { previous };
		},
		onError: (_error, { id }, context) => {
			if (context?.previous) {
				queryClient.setQueryData(coursesKeys.detail(id), context.previous);
			}
		},
		onSuccess: ({ message }, { id }) => {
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
		mutationFn: (id: string) => deleteCourse(id),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: coursesKeys.lists() });
			onSuccessCallback?.();
		},
	});
}
