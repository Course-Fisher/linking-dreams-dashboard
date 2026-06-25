import { useMutation, useQueryClient } from "@tanstack/react-query";
import { resourcesKeys } from "./constants";
import {
	createResource,
	deleteResource,
	reorderResources,
	updateResource,
} from "./services";

export function useCreateResource(
	isAdmin: boolean,
	courseId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data: import("./schema").ICreateResourcePayload) =>
			createResource(isAdmin, courseId, data),
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: resourcesKeys.lists(courseId),
			});
			onSuccessCallback?.();
		},
	});
}

export function useUpdateResource(
	isAdmin: boolean,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: ({
			id,
			data,
		}: {
			id: string;
			data: import("./schema").IUpdateResourcePayload;
		}) => updateResource(isAdmin, id, data),
		onSuccess: (result) => {
			queryClient.invalidateQueries({
				queryKey: resourcesKeys.detail(result.id),
			});
			queryClient.invalidateQueries({ queryKey: resourcesKeys.all });
			onSuccessCallback?.();
		},
	});
}

export function useDeleteResource(
	isAdmin: boolean,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (id: string) => deleteResource(isAdmin, id),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: resourcesKeys.all });
			onSuccessCallback?.();
		},
	});
}

export function useReorderResources(
	isAdmin: boolean,
	courseId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (orders: { id: number; order: number }[]) =>
			reorderResources(isAdmin, courseId, orders),
		onMutate: async () => {
			await queryClient.cancelQueries({
				queryKey: resourcesKeys.lists(courseId),
			});
			const previousData = queryClient.getQueryData(
				resourcesKeys.lists(courseId),
			);
			return { previousData };
		},
		onError: (_err, _orders, context) => {
			if (context?.previousData) {
				queryClient.setQueryData(
					resourcesKeys.lists(courseId),
					context.previousData,
				);
			}
		},
		onSuccess: () => {
			onSuccessCallback?.();
		},
		onSettled: () => {
			queryClient.invalidateQueries({
				queryKey: resourcesKeys.lists(courseId),
			});
		},
	});
}
