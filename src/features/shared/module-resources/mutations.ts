import { useMutation, useQueryClient } from "@tanstack/react-query";
import { usePersona } from "#/features/shared/organization/current-access-context";
import { moduleResourcesKeys } from "./constants";
import type {
	ICreateModuleResourcePayload,
	IUpdateModuleResourcePayload,
} from "./schema";
import {
	createModuleResource,
	deleteModuleResource,
	reorderModuleResources,
	updateModuleResource,
} from "./services";

export function useCreateModuleResource(
	moduleId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	const persona = usePersona();
	return useMutation({
		mutationFn: (data: ICreateModuleResourcePayload) =>
			createModuleResource(persona, moduleId, data),
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: moduleResourcesKeys.moduleLists(moduleId),
			});
			onSuccessCallback?.();
		},
	});
}

export function useUpdateModuleResource(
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
			data: IUpdateModuleResourcePayload;
		}) => updateModuleResource(persona, id, data),
		onSuccess: (result) => {
			queryClient.invalidateQueries({
				queryKey: moduleResourcesKeys.detail(result.id),
			});
			queryClient.invalidateQueries({
				queryKey: moduleResourcesKeys.moduleLists(moduleId),
			});
			onSuccessCallback?.();
		},
	});
}

export function useDeleteModuleResource(
	moduleId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	const persona = usePersona();
	return useMutation({
		mutationFn: (id: string) => deleteModuleResource(persona, id),
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: moduleResourcesKeys.moduleLists(moduleId),
			});
			onSuccessCallback?.();
		},
	});
}

export function useReorderModuleResources(
	moduleId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	const persona = usePersona();
	return useMutation({
		mutationFn: (orders: { id: number; order: number }[]) =>
			reorderModuleResources(persona, moduleId, orders),
		onMutate: async () => {
			await queryClient.cancelQueries({
				queryKey: moduleResourcesKeys.moduleLists(moduleId),
			});
			const previousData = queryClient.getQueryData(
				moduleResourcesKeys.moduleLists(moduleId),
			);
			return { previousData };
		},
		onError: (_err, _orders, context) => {
			if (context?.previousData) {
				queryClient.setQueryData(
					moduleResourcesKeys.moduleLists(moduleId),
					context.previousData,
				);
			}
		},
		onSuccess: () => {
			onSuccessCallback?.();
		},
		onSettled: () => {
			queryClient.invalidateQueries({
				queryKey: moduleResourcesKeys.moduleLists(moduleId),
			});
		},
	});
}
