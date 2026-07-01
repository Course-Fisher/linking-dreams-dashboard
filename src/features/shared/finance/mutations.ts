import { useMutation, useQueryClient } from "@tanstack/react-query";
import { financeKeys } from "./constants";
import { releasePayment } from "./services";

export function useReleasePayment(options?: { onSuccess?: () => void }) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: releasePayment,
		onSuccess: (_data, instructorId) => {
			queryClient.invalidateQueries({ queryKey: financeKeys.instructors() });
			queryClient.invalidateQueries({
				queryKey: financeKeys.instructor(instructorId),
			});
			queryClient.invalidateQueries({
				queryKey: financeKeys.settlements(instructorId),
			});
			options?.onSuccess?.();
		},
	});
}
