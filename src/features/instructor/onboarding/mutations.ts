import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { onboardingKeys } from "./constants";
import type { InstructorOnboardingFormSchema } from "./schema";
import {
	createProfile,
	type IProfileDocumentFile,
	updateProfile,
} from "./services";
import type { IUpdateProfilePayload } from "./types";

export function useCreateProfile(options?: { onSuccess?: () => void }) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: ({
			payload,
			files,
		}: {
			payload: InstructorOnboardingFormSchema;
			files?: IProfileDocumentFile[];
		}) => createProfile(payload, files),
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
		mutationFn: ({
			payload,
			files,
		}: {
			payload: IUpdateProfilePayload;
			files?: IProfileDocumentFile[];
		}) => updateProfile(payload, files),
		onSuccess: () => {
			toast.success("Profile saved");
			queryClient.invalidateQueries({ queryKey: onboardingKeys.profile() });
			options?.onSuccess?.();
		},
	});
}
