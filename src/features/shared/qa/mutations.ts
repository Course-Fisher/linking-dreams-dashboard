import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { qaKeys } from "./constants";
import {
	createAnswer,
	deleteAnswer,
	deleteQuestion,
	updateAnswer,
	updateQuestion,
} from "./services";

/** Invalidate both the thread detail and the course question list. */
function useQaInvalidator(courseId: string, questionId?: string) {
	const queryClient = useQueryClient();
	return () => {
		queryClient.invalidateQueries({
			queryKey: qaKeys.listByCourse(courseId),
		});
		if (questionId) {
			queryClient.invalidateQueries({ queryKey: qaKeys.detail(questionId) });
		}
	};
}

export function useUpdateQuestion(courseId: string, questionId: string) {
	const invalidate = useQaInvalidator(courseId, questionId);
	return useMutation({
		mutationFn: (payload: {
			title?: string;
			body?: string;
			isResolved?: boolean;
		}) => updateQuestion(questionId, payload),
		onSuccess: () => {
			toast.success("Question updated");
			invalidate();
		},
	});
}

export function useDeleteQuestion(
	courseId: string,
	onSuccessCallback?: () => void,
) {
	const invalidate = useQaInvalidator(courseId);
	return useMutation({
		mutationFn: (id: string) => deleteQuestion(id),
		onSuccess: ({ message }) => {
			toast.success(message);
			invalidate();
			onSuccessCallback?.();
		},
	});
}

export function useCreateAnswer(
	courseId: string,
	questionId: string,
	onSuccessCallback?: () => void,
) {
	const invalidate = useQaInvalidator(courseId, questionId);
	return useMutation({
		mutationFn: (body: string) => createAnswer(questionId, body),
		onSuccess: () => {
			toast.success("Answer posted");
			invalidate();
			onSuccessCallback?.();
		},
	});
}

export function useUpdateAnswer(courseId: string, questionId: string) {
	const invalidate = useQaInvalidator(courseId, questionId);
	return useMutation({
		mutationFn: ({
			id,
			payload,
		}: {
			id: string;
			payload: { body?: string; isAccepted?: boolean };
		}) => updateAnswer(id, payload),
		onSuccess: () => {
			invalidate();
		},
	});
}

export function useDeleteAnswer(courseId: string, questionId: string) {
	const invalidate = useQaInvalidator(courseId, questionId);
	return useMutation({
		mutationFn: (id: string) => deleteAnswer(id),
		onSuccess: ({ message }) => {
			toast.success(message);
			invalidate();
		},
	});
}
