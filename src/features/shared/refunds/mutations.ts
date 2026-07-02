import { reviewRefund } from "#/features/shared/refunds/services";

// Returns a config object for useMutation() — call as: useMutation(useReviewRefund(onSuccess))
export const useReviewRefund = (onSuccess?: () => void) => ({
	mutationFn: reviewRefund,
	onSuccess,
});
