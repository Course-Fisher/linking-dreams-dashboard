import { useMutation, useQueryClient } from "@tanstack/react-query";
import { adminOnboardingKeys } from "./constants";
import { reviewProfile } from "./services";

export function useReviewProfile(options?: { onSuccess?: () => void }) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: reviewProfile,
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: adminOnboardingKeys.profiles(),
			});
			options?.onSuccess?.();
		},
	});
}
