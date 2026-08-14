import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { instructorDocumentsKeys, onboardingKeys } from "./constants";
import {
	createProfile,
	deleteDocument,
	type IProfileDocumentFile,
	submitProfile,
	updateDocument,
	updateProfile,
	uploadDocument,
} from "./services";
import type { ICreateProfilePayload, IUpdateProfilePayload } from "./types";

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

export function useUploadDocument(options?: {
	onSuccess?: () => void;
	successMessage?: string;
}) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: uploadDocument,
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: instructorDocumentsKeys.all });
			toast.success(options?.successMessage ?? "Document uploaded");
			options?.onSuccess?.();
		},
	});
}

export function useUpdateDocument(options?: { onSuccess?: () => void }) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: updateDocument,
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: instructorDocumentsKeys.all });
			toast.success("Entry saved");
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
