import { reviewRefund } from "#/features/shared/refunds/services";

export const useReviewRefund = (onSuccess?: () => void) => ({
	mutationFn: reviewRefund,
	onSuccess,
});
