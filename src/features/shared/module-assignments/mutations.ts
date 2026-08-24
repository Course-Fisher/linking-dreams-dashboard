import { useMutation, useQueryClient } from "@tanstack/react-query";
import { usePersona } from "#/features/shared/organization/current-access-context";
import { moduleAssignmentsKeys } from "./constants";
import type {
	ICreateModuleAssignmentPayload,
	IUpdateModuleAssignmentPayload,
} from "./schema";
import {
	createModuleAssignment,
	deleteModuleAssignment,
	reorderModuleAssignments,
	updateModuleAssignment,
} from "./services";

export function useCreateModuleAssignment(
	moduleId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	const persona = usePersona();
	return useMutation({
		mutationFn: (data: ICreateModuleAssignmentPayload) =>
			createModuleAssignment(persona, moduleId, data),
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: moduleAssignmentsKeys.moduleLists(moduleId),
			});
			onSuccessCallback?.();
		},
	});
}

export function useUpdateModuleAssignment(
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
			data: IUpdateModuleAssignmentPayload;
		}) => updateModuleAssignment(persona, id, data),
		onSuccess: (result) => {
			queryClient.invalidateQueries({
				queryKey: moduleAssignmentsKeys.detail(result.id),
			});
			queryClient.invalidateQueries({
				queryKey: moduleAssignmentsKeys.moduleLists(moduleId),
			});
			onSuccessCallback?.();
		},
	});
}

export function useDeleteModuleAssignment(
	moduleId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	const persona = usePersona();
	return useMutation({
		mutationFn: (id: string) => deleteModuleAssignment(persona, id),
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: moduleAssignmentsKeys.moduleLists(moduleId),
			});
			onSuccessCallback?.();
		},
	});
}

export function useReorderModuleAssignments(
	moduleId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	const persona = usePersona();
	return useMutation({
		mutationFn: (orders: { id: number; order: number }[]) =>
			reorderModuleAssignments(persona, moduleId, orders),
		onMutate: async () => {
			await queryClient.cancelQueries({
				queryKey: moduleAssignmentsKeys.moduleLists(moduleId),
			});
			const previousData = queryClient.getQueryData(
				moduleAssignmentsKeys.moduleLists(moduleId),
			);
			return { previousData };
		},
		onError: (_err, _orders, context) => {
			if (context?.previousData) {
				queryClient.setQueryData(
					moduleAssignmentsKeys.moduleLists(moduleId),
					context.previousData,
				);
			}
		},
		onSuccess: () => {
			onSuccessCallback?.();
		},
		onSettled: () => {
			queryClient.invalidateQueries({
				queryKey: moduleAssignmentsKeys.moduleLists(moduleId),
			});
		},
	});
}
