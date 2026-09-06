import { useMutation, useQueryClient } from "@tanstack/react-query";
import { usePersona } from "#/features/shared/organization/current-access-context";
import { moduleNotesKeys } from "./constants";
import type {
	ICreateModuleNotePayload,
	IUpdateModuleNotePayload,
} from "./schema";
import {
	createModuleNote,
	deleteModuleNote,
	reorderModuleNotes,
	updateModuleNote,
} from "./services";

export function useCreateModuleNote(
	moduleId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	const persona = usePersona();
	return useMutation({
		mutationFn: (data: ICreateModuleNotePayload) =>
			createModuleNote(persona, moduleId, data),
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
	const persona = usePersona();
	return useMutation({
		mutationFn: ({
			id,
			data,
		}: {
			id: string;
			data: IUpdateModuleNotePayload;
		}) => updateModuleNote(persona, id, data),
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
	const persona = usePersona();
	return useMutation({
		mutationFn: (id: string) => deleteModuleNote(persona, id),
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: moduleNotesKeys.moduleLists(moduleId),
			});
			onSuccessCallback?.();
		},
	});
}

export function useReorderModuleNotes(
	moduleId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	const persona = usePersona();
	return useMutation({
		mutationFn: (orders: { id: number; order: number }[]) =>
			reorderModuleNotes(persona, moduleId, orders),
		onMutate: async () => {
			await queryClient.cancelQueries({
				queryKey: moduleNotesKeys.moduleLists(moduleId),
			});
			const previousData = queryClient.getQueryData(
				moduleNotesKeys.moduleLists(moduleId),
			);
			return { previousData };
		},
		onError: (_err, _orders, context) => {
			if (context?.previousData) {
				queryClient.setQueryData(
					moduleNotesKeys.moduleLists(moduleId),
					context.previousData,
				);
			}
		},
		onSuccess: () => {
			onSuccessCallback?.();
		},
		onSettled: () => {
			queryClient.invalidateQueries({
				queryKey: moduleNotesKeys.moduleLists(moduleId),
			});
		},
	});
}
