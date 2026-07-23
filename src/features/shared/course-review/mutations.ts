import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { authClient } from "#/lib/auth-client";
import { courseReviewKeys } from "./constants";
import {
	postFeedback,
	proposeSplitOffer,
	publishCourse,
	requestChanges,
	respondSplitOffer,
	submitForReview,
} from "./services";
import type {
	IPostFeedbackPayload,
	IProposeSplitPayload,
	IRespondSplitPayload,
	IReviewEvent,
	ReviewAuthorRole,
} from "./types";

function invalidateCourse(
	queryClient: ReturnType<typeof useQueryClient>,
	courseId: string,
) {
	queryClient.invalidateQueries({
		queryKey: courseReviewKeys.thread(courseId),
	});
	queryClient.invalidateQueries({ queryKey: ["admin", "courses"] });
	queryClient.invalidateQueries({ queryKey: ["instructor", "courses"] });
}

export function useSubmitForReview(
	courseId: string,
	options?: { onSuccess?: () => void },
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: () => submitForReview(courseId),
		onSuccess: ({ message }) => {
			toast.success(message);
			invalidateCourse(queryClient, courseId);
			options?.onSuccess?.();
		},
	});
}

export function usePublishCourse(
	courseId: string,
	options?: { onSuccess?: () => void },
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: () => publishCourse(courseId),
		onSuccess: () => {
			toast.success("Course published");
			invalidateCourse(queryClient, courseId);
			options?.onSuccess?.();
		},
	});
}

export function useRequestChanges(
	courseId: string,
	options?: { onSuccess?: () => void },
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (payload: IPostFeedbackPayload) =>
			requestChanges(courseId, payload),
		onSuccess: ({ message }) => {
			toast.success(message);
			invalidateCourse(queryClient, courseId);
			options?.onSuccess?.();
		},
	});
}

export function usePostFeedback(
	courseId: string,
	authorRole: ReviewAuthorRole,
) {
	const queryClient = useQueryClient();
	const { data: session } = authClient.useSession();

	return useMutation({
		mutationFn: (payload: IPostFeedbackPayload) =>
			postFeedback(courseId, payload),
		onMutate: async (payload) => {
			const key = courseReviewKeys.thread(courseId);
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
					courseReviewKeys.thread(courseId),
					context.previous,
				);
			}
		},
		onSettled: () => invalidateCourse(queryClient, courseId),
	});
}

export function useProposeSplitOffer(
	courseId: string,
	options?: { onSuccess?: () => void },
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (payload: IProposeSplitPayload) =>
			proposeSplitOffer(courseId, payload),
		onSuccess: () => {
			invalidateCourse(queryClient, courseId);
			options?.onSuccess?.();
		},
	});
}

export function useRespondSplitOffer(
	courseId: string,
	options?: { onSuccess?: () => void },
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: ({
			offerId,
			payload,
		}: {
			offerId: number;
			payload: IRespondSplitPayload;
		}) => respondSplitOffer(courseId, offerId, payload),
		onSuccess: () => {
			invalidateCourse(queryClient, courseId);
			options?.onSuccess?.();
		},
	});
}
