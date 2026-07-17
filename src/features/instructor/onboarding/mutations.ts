import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { instructorDocumentsKeys, onboardingKeys } from "./constants";
import {
	createProfile,
	deleteDocument,
	type IProfileDocumentFile,
	submitProfile,
	updateProfile,
	uploadDocument,
} from "./services";
import type { ICreateProfilePayload, IUpdateProfilePayload } from "./types";

/**
 * Creates the onboarding draft (or resumes it — the endpoint is idempotent).
 * Silent by design: the wizard calls this while autosaving, where a toast on
 * every step would be noise.
 */
export function useCreateProfile(options?: { onSuccess?: () => void }) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: ({
			payload,
			files,
		}: {
			payload: ICreateProfilePayload;
			files?: IProfileDocumentFile[];
		}) => createProfile(payload, files),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: onboardingKeys.profile() });
			options?.onSuccess?.();
		},
	});
}

export function useUpdateProfile(options?: {
	onSuccess?: () => void;
	/** Suppress the success toast — for background autosaves. */
	silent?: boolean;
}) {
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
			if (!options?.silent) toast.success("Profile saved");
			queryClient.invalidateQueries({ queryKey: onboardingKeys.profile() });
			options?.onSuccess?.();
		},
	});
}

export function useSubmitProfile(options?: { onSuccess?: () => void }) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: submitProfile,
		onSuccess: ({ message }) => {
			toast.success(message);
			queryClient.invalidateQueries({ queryKey: onboardingKeys.profile() });
			options?.onSuccess?.();
		},
	});
}

export function useUploadDocument(options?: { onSuccess?: () => void }) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: uploadDocument,
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: instructorDocumentsKeys.all });
			toast.success("Document uploaded");
			options?.onSuccess?.();
		},
	});
}

export function useDeleteDocument(options?: { onSuccess?: () => void }) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (id: number) => deleteDocument(id),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: instructorDocumentsKeys.all });
			toast.success("Document deleted");
			options?.onSuccess?.();
		},
	});
}
