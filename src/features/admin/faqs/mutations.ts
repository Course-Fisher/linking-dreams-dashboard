import { useMutation, useQueryClient } from "@tanstack/react-query";
import { faqsKeys } from "./constants";
import { createFaq, deleteFaq, updateFaq } from "./services";
import type { ICreateFaqPayload, IUpdateFaqPayload } from "./types";

export function useCreateFaq(onSuccessCallback?: () => void) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (payload: ICreateFaqPayload) => createFaq(payload),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: faqsKeys.all });
			onSuccessCallback?.();
		},
	});
}

export function useUpdateFaq(onSuccessCallback?: () => void) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: ({ id, payload }: { id: number; payload: IUpdateFaqPayload }) =>
			updateFaq(id, payload),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: faqsKeys.all });
			onSuccessCallback?.();
		},
	});
}

export function useDeleteFaq(onSuccessCallback?: () => void) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (id: number) => deleteFaq(id),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: faqsKeys.all });
			onSuccessCallback?.();
		},
	});
}
