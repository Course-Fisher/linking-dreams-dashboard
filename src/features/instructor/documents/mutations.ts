import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { instructorDocumentsKeys } from "./constants";
import { deleteDocument, uploadDocument } from "./services";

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
