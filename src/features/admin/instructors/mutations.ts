import { useMutation, useQueryClient } from "@tanstack/react-query";
import { adminOnboardingKeys } from "./constants";
import {
	proposeSplitOffer,
	respondSplitOffer,
	reviewProfile,
} from "./services";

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

export function useProposeSplitOffer(
	profileId: number,
	options?: { onSuccess?: () => void },
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: proposeSplitOffer,
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: adminOnboardingKeys.splitOffers(profileId),
			});
			options?.onSuccess?.();
		},
	});
}

export function useRespondSplitOffer(
	profileId: number,
	options?: { onSuccess?: () => void },
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: respondSplitOffer,
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: adminOnboardingKeys.splitOffers(profileId),
			});
			queryClient.invalidateQueries({
				queryKey: adminOnboardingKeys.profile(profileId),
			});
			options?.onSuccess?.();
		},
	});
}
