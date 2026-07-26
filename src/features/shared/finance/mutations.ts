import { useMutation, useQueryClient } from "@tanstack/react-query";
import { financeKeys } from "./constants";
import { createAdjustment, releasePayment } from "./services";

export function useReleasePayment(options?: { onSuccess?: () => void }) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: releasePayment,
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: financeKeys.all });
			options?.onSuccess?.();
		},
	});
}

export function useCreateAdjustment(options?: { onSuccess?: () => void }) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: createAdjustment,
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: financeKeys.all });
			options?.onSuccess?.();
		},
	});
}
