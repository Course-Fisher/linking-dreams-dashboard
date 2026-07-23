import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { authClient } from "#/lib/auth-client";
import { qaKeys } from "./constants";
import {
	createAnswer,
	deleteAnswer,
	deleteQuestion,
	updateAnswer,
	updateQuestion,
} from "./services";
import type { IQaQuestion } from "./types";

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
	const queryClient = useQueryClient();
	const invalidate = useQaInvalidator(courseId, questionId);
	const { data: session } = authClient.useSession();

	return useMutation({
		mutationFn: (body: string) => createAnswer(questionId, body),
		onMutate: async (body) => {
			const key = qaKeys.detail(questionId);
			await queryClient.cancelQueries({ queryKey: key });
			const previous = queryClient.getQueryData<IQaQuestion>(key);

			if (previous && session?.user) {
				const now = new Date().toISOString();
				queryClient.setQueryData<IQaQuestion>(key, {
					...previous,
					answers: [
						...previous.answers,
						{
							id: -(previous.answers.length + 1),
							questionId: previous.id,
							authorId: session.user.id,
							author: {
								id: session.user.id,
								name: session.user.name,
								image: session.user.image,
							},
							body,
							isAccepted: false,
							createdAt: now,
							updatedAt: now,
						},
					],
				});
			}
			return { previous };
		},
		onError: (_error, _body, context) => {
			if (context?.previous) {
				queryClient.setQueryData(qaKeys.detail(questionId), context.previous);
			}
		},
		onSuccess: () => {
			toast.success("Answer posted");
			onSuccessCallback?.();
		},
		onSettled: () => invalidate(),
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
