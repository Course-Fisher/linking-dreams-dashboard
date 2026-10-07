import {
	attachRefundProof,
	reviewRefund,
} from "#/features/shared/refunds/services";

export const useAttachRefundProof = (onSuccess?: () => void) => ({
	mutationFn: attachRefundProof,
	onSuccess,
});

export const useReviewRefund = (onSuccess?: () => void) => ({
	mutationFn: reviewRefund,
	onSuccess,
});
