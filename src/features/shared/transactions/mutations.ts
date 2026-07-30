import {
	reviewTransaction,
	updateTransaction,
} from "#/features/shared/transactions/services";

export const useReviewTransaction = (onSuccess?: () => void) => ({
	mutationFn: reviewTransaction,
	onSuccess,
});

export const useUpdateTransaction = (onSuccess?: () => void) => ({
	mutationFn: updateTransaction,
	onSuccess,
});
