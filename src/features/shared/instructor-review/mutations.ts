import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { onboardingKeys } from "#/features/instructor/onboarding/constants";
import { instructorReviewKeys } from "./constants";
import {
	postMyReviewMessage,
	postReviewMessage,
	resubmitApplication,
} from "./services";

export function usePostMyReviewMessage() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: postMyReviewMessage,
		onSettled: () =>
			queryClient.invalidateQueries({ queryKey: instructorReviewKeys.mine() }),
	});
}

export function usePostReviewMessage(profileId: string) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (message: string) => postReviewMessage(profileId, message),
		onSettled: () =>
			queryClient.invalidateQueries({
				queryKey: instructorReviewKeys.thread(profileId),
			}),
	});
}

export function useResubmitApplication(onSuccess?: () => void) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (message?: string) => resubmitApplication(message),
		onSuccess: () => {
			toast.success("Application resubmitted, we'll review it shortly");
			onSuccess?.();
		},
		onSettled: () => {
			queryClient.invalidateQueries({ queryKey: instructorReviewKeys.mine() });
			queryClient.invalidateQueries({ queryKey: onboardingKeys.all });
		},
	});
}
