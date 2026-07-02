import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { instructorDocumentsKeys, onboardingKeys } from "./constants";
import {
	createProfile,
	deleteDocument,
	type IProfileDocumentFile,
	proposeSplitOffer,
	respondSplitOffer,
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

export function useProposeSplitOffer(options?: { onSuccess?: () => void }) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: proposeSplitOffer,
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: onboardingKeys.splitOffers() });
			options?.onSuccess?.();
		},
	});
}

export function useRespondSplitOffer(options?: { onSuccess?: () => void }) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: respondSplitOffer,
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: onboardingKeys.splitOffers() });
			queryClient.invalidateQueries({ queryKey: onboardingKeys.profile() });
			options?.onSuccess?.();
		},
	});
}
