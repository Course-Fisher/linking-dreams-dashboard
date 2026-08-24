import {
	queryOptions,
	useMutation,
	useQueryClient,
} from "@tanstack/react-query";
import type {
	ICreateResourcePayload,
	IUpdateResourcePayload,
} from "#/features/shared/resources/schema";
import type { IResource } from "#/features/shared/resources/types";
import { axiosInstance } from "#/lib/api-client";
import type { CursorPaginationParams, IPaginatedResponse } from "#/types";

export const resourcesKeys = {
	all: ["instructor", "lessons", "resources"] as const,
	lists: (lessonId: string, params?: Record<string, unknown>) =>
		[...resourcesKeys.all, "list", lessonId, params] as const,
	detail: (id: string) => [...resourcesKeys.all, "detail", id] as const,
};

const lessonResourcesPath = (lessonId: string) =>
	`/instructor/lessons/${lessonId}/resources`;

export async function fetchLessonResources(
	lessonId: string,
	params?: CursorPaginationParams,
) {
	const { data } = await axiosInstance.get<IPaginatedResponse<IResource>>(
		lessonResourcesPath(lessonId),
		{ params },
	);
	return data;
}

export async function createResource(
	lessonId: string,
	data: ICreateResourcePayload,
) {
	const response = await axiosInstance.post<IResource>(
		lessonResourcesPath(lessonId),
		data,
	);
	return response.data;
}

export async function updateResource(id: string, data: IUpdateResourcePayload) {
	const response = await axiosInstance.patch<IResource>(
		`/instructor/resources/${id}`,
		data,
	);
	return response.data;
}

export async function deleteResource(id: string) {
	await axiosInstance.delete(`/instructor/resources/${id}`);
}

export async function reorderResources(
	lessonId: string,
	orders: { id: number; order: number }[],
) {
	const response = await axiosInstance.patch<{ success: boolean }>(
		`${lessonResourcesPath(lessonId)}/reorder`,
		{ orders },
	);
	return response.data;
}

export const getLessonResourcesOptions = (
	lessonId: string,
	params?: CursorPaginationParams,
) =>
	queryOptions({
		queryKey: resourcesKeys.lists(lessonId, params),
		queryFn: () => fetchLessonResources(lessonId, params),
		enabled: !!lessonId,
	});

export function useCreateResource(
	lessonId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data: ICreateResourcePayload) =>
			createResource(lessonId, data),
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: resourcesKeys.lists(lessonId),
			});
			onSuccessCallback?.();
		},
	});
}

export function useUpdateResource(
	lessonId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: ({ id, data }: { id: string; data: IUpdateResourcePayload }) =>
			updateResource(id, data),
		onSuccess: (result) => {
			queryClient.invalidateQueries({
				queryKey: resourcesKeys.detail(result.id),
			});
			queryClient.invalidateQueries({
				queryKey: resourcesKeys.lists(lessonId),
			});
			onSuccessCallback?.();
		},
	});
}

export function useDeleteResource(
	lessonId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (id: string) => deleteResource(id),
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: resourcesKeys.lists(lessonId),
			});
			onSuccessCallback?.();
		},
	});
}

export function useReorderResources(
	lessonId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (orders: { id: number; order: number }[]) =>
			reorderResources(lessonId, orders),
		onMutate: async () => {
			await queryClient.cancelQueries({
				queryKey: resourcesKeys.lists(lessonId),
			});
			const previousData = queryClient.getQueryData(
				resourcesKeys.lists(lessonId),
			);
			return { previousData };
		},
		onError: (_err, _orders, context) => {
			if (context?.previousData) {
				queryClient.setQueryData(
					resourcesKeys.lists(lessonId),
					context.previousData,
				);
			}
		},
		onSuccess: () => {
			onSuccessCallback?.();
		},
		onSettled: () => {
			queryClient.invalidateQueries({
				queryKey: resourcesKeys.lists(lessonId),
			});
		},
	});
}
