import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { quizzesKeys } from "./constants";
import type { ICreateQuizPayload, IUpdateQuizPayload } from "./schema";
import { createQuiz, deleteQuiz, updateQuiz } from "./services";

export function useCreateQuiz(
	courseId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (payload: ICreateQuizPayload) => createQuiz(courseId, payload),
		onSuccess: ({ message }) => {
			toast.success(message);
			queryClient.invalidateQueries({
				queryKey: quizzesKeys.listByCourse(courseId),
			});
			onSuccessCallback?.();
		},
	});
}

export function useUpdateQuiz(
	courseId: string,
	id: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (payload: IUpdateQuizPayload) => updateQuiz(id, payload),
		onSuccess: ({ message }) => {
			toast.success(message);
			queryClient.invalidateQueries({
				queryKey: quizzesKeys.listByCourse(courseId),
			});
			queryClient.invalidateQueries({ queryKey: quizzesKeys.detail(id) });
			onSuccessCallback?.();
		},
	});
}

export function useDeleteQuiz(
	courseId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (id: string) => deleteQuiz(id),
		onSuccess: ({ message }) => {
			toast.success(message);
			queryClient.invalidateQueries({
				queryKey: quizzesKeys.listByCourse(courseId),
			});
			onSuccessCallback?.();
		},
	});
}
