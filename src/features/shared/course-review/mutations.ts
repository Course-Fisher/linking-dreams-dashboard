import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { courseReviewKeys } from "./constants";
import {
	postFeedback,
	proposeSplitOffer,
	publishCourse,
	type ReviewRole,
	requestChanges,
	respondSplitOffer,
	submitForReview,
} from "./services";
import type {
	IPostFeedbackPayload,
	IProposeSplitPayload,
	IRespondSplitPayload,
} from "./types";

// Every mutation invalidates both the review thread and the course detail
// query (admin/instructor each key it under their own feature slice's
// ["admin"|"instructor", "courses", "detail", id] tuple) so status/splitPercentage
// changes on the course show up immediately.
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

export function usePostFeedback(role: ReviewRole, courseId: string) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (payload: IPostFeedbackPayload) =>
			postFeedback(role, courseId, payload),
		onSuccess: () => invalidateCourse(queryClient, courseId),
	});
}

export function useProposeSplitOffer(
	role: ReviewRole,
	courseId: string,
	options?: { onSuccess?: () => void },
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (payload: IProposeSplitPayload) =>
			proposeSplitOffer(role, courseId, payload),
		onSuccess: () => {
			invalidateCourse(queryClient, courseId);
			options?.onSuccess?.();
		},
	});
}

export function useRespondSplitOffer(
	role: ReviewRole,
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
		}) => respondSplitOffer(role, courseId, offerId, payload),
		onSuccess: () => {
			invalidateCourse(queryClient, courseId);
			options?.onSuccess?.();
		},
	});
}
