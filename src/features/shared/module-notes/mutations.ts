import { useMutation, useQueryClient } from "@tanstack/react-query";
import { moduleNotesKeys } from "./constants";
import type {
	ICreateModuleNotePayload,
	IUpdateModuleNotePayload,
} from "./schema";
import {
	createModuleNote,
	deleteModuleNote,
	updateModuleNote,
} from "./services";

export function useCreateModuleNote(
	moduleId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data: ICreateModuleNotePayload) =>
			createModuleNote(moduleId, data),
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: moduleNotesKeys.moduleLists(moduleId),
			});
			onSuccessCallback?.();
		},
	});
}

export function useUpdateModuleNote(
	moduleId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: ({
			id,
			data,
		}: {
			id: string;
			data: IUpdateModuleNotePayload;
		}) => updateModuleNote(id, data),
		onSuccess: (result) => {
			queryClient.invalidateQueries({
				queryKey: moduleNotesKeys.detail(result.id),
			});
			queryClient.invalidateQueries({
				queryKey: moduleNotesKeys.moduleLists(moduleId),
			});
			onSuccessCallback?.();
		},
	});
}

export function useDeleteModuleNote(
	moduleId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (id: string) => deleteModuleNote(id),
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: moduleNotesKeys.moduleLists(moduleId),
			});
			onSuccessCallback?.();
		},
	});
}
