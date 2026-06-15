import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { onboardingKeys } from "./constants";
import type { InstructorOnboardingFormSchema } from "./schema";
import {
	createProfile,
	submitForReview,
	updateProfile,
} from "./services";
import type { IUpdateProfilePayload } from "./types";

export function useCreateProfile(options?: { onSuccess?: () => void }) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (payload: InstructorOnboardingFormSchema) => createProfile(payload),
		onSuccess: ({ message }) => {
			toast.success(message);
			queryClient.invalidateQueries({ queryKey: onboardingKeys.profile() });
			options?.onSuccess?.();
		},
	});
}

export function useUpdateProfile(options?: { onSuccess?: () => void }) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (payload: IUpdateProfilePayload) => updateProfile(payload),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: onboardingKeys.profile() });
			options?.onSuccess?.();
		},
	});
}

export function useSubmitForReview(options?: { onSuccess?: () => void }) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: submitForReview,
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: onboardingKeys.profile() });
			options?.onSuccess?.();
		},
	});
}

export function useResubmitProfile(options?: { onSuccess?: () => void }) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: async (payload: InstructorOnboardingFormSchema) => {
			await updateProfile(payload);
			return submitForReview();
		},
		onSuccess: () => {
			toast.success("Profile resubmitted for review");
			queryClient.invalidateQueries({ queryKey: onboardingKeys.profile() });
			options?.onSuccess?.();
		},
	});
}
