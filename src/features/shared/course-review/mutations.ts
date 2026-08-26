import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { usePersona } from "#/features/shared/organization/current-access-context";
import { authClient } from "#/lib/auth-client";
import type { Persona } from "#/lib/persona";
import { courseReviewKeys } from "./constants";
import {
	postFeedback,
	publishCourse,
	rejectCourse,
	requestChanges,
	setSplit,
	submitForReview,
} from "./services";
import type {
	IPostFeedbackPayload,
	IReviewEvent,
	ReviewAuthorRole,
} from "./types";

function invalidateCourse(
	queryClient: ReturnType<typeof useQueryClient>,
	persona: Persona,
	courseId: string,
) {
	queryClient.invalidateQueries({
		queryKey: courseReviewKeys.thread(persona, courseId),
	});
	queryClient.invalidateQueries({ queryKey: ["admin", "courses"] });
	queryClient.invalidateQueries({ queryKey: ["instructor", "courses"] });
}

export function useSubmitForReview(
	courseId: string,
	options?: { onSuccess?: () => void },
) {
	const queryClient = useQueryClient();
	const persona = usePersona();
	return useMutation({
		mutationFn: () => submitForReview(persona, courseId),
		onSuccess: ({ message }) => {
			toast.success(message);
			invalidateCourse(queryClient, persona, courseId);
			options?.onSuccess?.();
		},
	});
}

export function usePublishCourse(
	courseId: string,
	options?: { onSuccess?: () => void },
) {
	const queryClient = useQueryClient();
	const persona = usePersona();
	return useMutation({
		mutationFn: () => publishCourse(courseId),
		onSuccess: () => {
			toast.success("Course published");
			invalidateCourse(queryClient, persona, courseId);
			options?.onSuccess?.();
		},
	});
}

export function useRequestChanges(
	courseId: string,
	options?: { onSuccess?: () => void },
) {
	const queryClient = useQueryClient();
	const persona = usePersona();
	return useMutation({
		mutationFn: (payload: IPostFeedbackPayload) =>
			requestChanges(courseId, payload),
		onSuccess: ({ message }) => {
			toast.success(message);
			invalidateCourse(queryClient, persona, courseId);
			options?.onSuccess?.();
		},
	});
}

export function useRejectCourse(
	courseId: string,
	options?: { onSuccess?: () => void },
) {
	const queryClient = useQueryClient();
	const persona = usePersona();
	return useMutation({
		mutationFn: (payload: IPostFeedbackPayload) =>
			rejectCourse(courseId, payload),
		onSuccess: ({ message }) => {
			toast.success(message);
			invalidateCourse(queryClient, persona, courseId);
			options?.onSuccess?.();
		},
	});
}

export function usePostFeedback(
	courseId: string,
	authorRole: ReviewAuthorRole,
) {
	const queryClient = useQueryClient();
	const persona = usePersona();
	const { data: session } = authClient.useSession();

	return useMutation({
		mutationFn: (payload: IPostFeedbackPayload) =>
			postFeedback(persona, courseId, payload),
		onMutate: async (payload) => {
			const key = courseReviewKeys.thread(persona, courseId);
			await queryClient.cancelQueries({ queryKey: key });
			const previous = queryClient.getQueryData<IReviewEvent[]>(key);

			if (previous && session?.user) {
				queryClient.setQueryData<IReviewEvent[]>(key, [
					...previous,
					{
						id: -(previous.length + 1),
						courseId: Number(courseId),
						authorId: session.user.id,
						authorRole,
						author: { name: session.user.name, image: session.user.image },
						message: payload.message,
						percentage: null,
						status: null,
						respondedById: null,
						respondedAt: null,
						createdAt: new Date().toISOString(),
					},
				]);
			}
			return { previous };
		},
		onError: (_error, _payload, context) => {
			if (context?.previous) {
				queryClient.setQueryData(
					courseReviewKeys.thread(persona, courseId),
					context.previous,
				);
			}
		},
		onSettled: () => invalidateCourse(queryClient, persona, courseId),
	});
}

export function useSetSplit(
	courseId: string,
	options?: { onSuccess?: () => void },
) {
	const queryClient = useQueryClient();
	const persona = usePersona();
	return useMutation({
		mutationFn: (percentage: number) => setSplit(courseId, percentage),
		onSuccess: () => {
			toast.success("Revenue split saved");
			invalidateCourse(queryClient, persona, courseId);
			options?.onSuccess?.();
		},
	});
}
