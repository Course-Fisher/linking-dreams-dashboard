import { reviewTransaction } from "#/features/shared/transactions/services";

export const useReviewTransaction = (onSuccess?: () => void) => ({
	mutationFn: reviewTransaction,
	onSuccess,
});
