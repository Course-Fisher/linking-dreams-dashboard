import {
	queryOptions,
	useMutation,
	useQueryClient,
} from "@tanstack/react-query";
import type {
	ICreateResourcePayload,
	IUpdateResourcePayload,
} from "#/features/shared/courses/schemas/resource";
import type { IResource } from "#/features/shared/courses/types/resource";
import type { IPaginatedResponse } from "#/types";
import { axiosInstance } from "@/lib/api-client";

export const resourcesKeys = {
	all: ["resources"] as const,
	lists: (courseId: string, params?: Record<string, unknown>) =>
		[...resourcesKeys.all, "list", courseId, params] as const,
	detail: (id: string) => [...resourcesKeys.all, "detail", id] as const,
};

export const getResourcesOptions = (
	courseId: string,
	params?: { cursor?: string; limit?: number },
) => {
	return queryOptions({
		queryKey: resourcesKeys.lists(courseId, params),
		queryFn: async () => {
			const { data } = await axiosInstance.get<IPaginatedResponse<IResource>>(
				`/courses/${courseId}/resources`,
				{ params },
			);
			return data;
		},
	});
};

export function useCreateResource(
	courseId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: async (data: ICreateResourcePayload) => {
			const response = await axiosInstance.post<IResource>(
				`/courses/${courseId}/resources`,
				data,
			);
			return response.data;
		},
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: resourcesKeys.lists(courseId),
			});
			if (onSuccessCallback) onSuccessCallback();
		},
	});
}

export function useUpdateResource(onSuccessCallback?: () => void) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: async ({
			id,
			data,
		}: {
			id: string;
			data: IUpdateResourcePayload;
		}) => {
			const response = await axiosInstance.patch<IResource>(
				`/resources/${id}`,
				data,
			);
			return response.data;
		},
		onSuccess: (result) => {
			queryClient.invalidateQueries({
				queryKey: resourcesKeys.detail(result.id),
			});
			queryClient.invalidateQueries({
				queryKey: resourcesKeys.all,
			});
			if (onSuccessCallback) onSuccessCallback();
		},
	});
}

export function useDeleteResource(onSuccessCallback?: () => void) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: async (id: string) => {
			await axiosInstance.delete(`/resources/${id}`);
		},
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: resourcesKeys.all,
			});
			if (onSuccessCallback) onSuccessCallback();
		},
	});
}

export function useReorderResources(
	courseId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: async (orders: { id: number; order: number }[]) => {
			const response = await axiosInstance.patch<{ success: boolean }>(
				`/courses/${courseId}/resources/reorder`,
				{ orders },
			);
			return response.data;
		},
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
			if (onSuccessCallback) onSuccessCallback();
		},
		onSettled: () => {
			queryClient.invalidateQueries({
				queryKey: resourcesKeys.lists(courseId),
			});
		},
	});
}
