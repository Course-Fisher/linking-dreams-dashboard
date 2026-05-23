import {
	queryOptions,
	useMutation,
	useQueryClient,
} from "@tanstack/react-query";
import type {
	ICreateSectionPayload,
	IUpdateSectionPayload,
} from "#/features/shared/courses/schemas/section";
import type { ISection } from "#/features/shared/courses/types/section";
import type { IPaginatedResponse } from "#/types";
import { axiosInstance } from "@/lib/api-client";
import { coursesKeys } from "./api";

export const sectionsKeys = {
	all: ["sections"] as const,
	lists: (courseId: string, params?: Record<string, unknown>) =>
		[...sectionsKeys.all, "list", courseId, params] as const,
};

export { coursesKeys, useUpdateCourse } from "./api";

export const getSectionsOptions = (
	courseId: string,
	params?: { cursor?: string; limit?: number; search?: string },
) => {
	return queryOptions({
		queryKey: sectionsKeys.lists(courseId, params),
		queryFn: async () => {
			const { data } = await axiosInstance.get<IPaginatedResponse<ISection>>(
				`/courses/${courseId}/sections`,
				{ params },
			);
			return data;
		},
	});
};

export function useCreateSection(
	courseId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: async (data: ICreateSectionPayload) => {
			const response = await axiosInstance.post<ISection>(
				`/courses/${courseId}/sections`,
				data,
			);
			return response.data;
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: sectionsKeys.lists(courseId) });
			queryClient.invalidateQueries({ queryKey: coursesKeys.detail(courseId) });
			if (onSuccessCallback) onSuccessCallback();
		},
	});
}

export function useUpdateSection(
	courseId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: async ({
			id,
			data,
		}: {
			id: string;
			data: IUpdateSectionPayload;
		}) => {
			const response = await axiosInstance.patch<ISection>(
				`/courses/${courseId}/sections/${id}`,
				data,
			);
			return response.data;
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: sectionsKeys.lists(courseId) });
			queryClient.invalidateQueries({ queryKey: coursesKeys.detail(courseId) });
			if (onSuccessCallback) onSuccessCallback();
		},
	});
}

export function useDeleteSection(
	courseId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: async (id: string) => {
			await axiosInstance.delete(`/courses/${courseId}/sections/${id}`);
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: sectionsKeys.lists(courseId) });
			queryClient.invalidateQueries({ queryKey: coursesKeys.detail(courseId) });
			if (onSuccessCallback) onSuccessCallback();
		},
	});
}

export function useReorderSections(
	courseId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: async (orders: { id: number; order: number }[]) => {
			const response = await axiosInstance.patch<{ success: boolean }>(
				`/courses/${courseId}/sections/reorder`,
				{ orders },
			);
			return response.data;
		},
		onMutate: async () => {
			await queryClient.cancelQueries({
				queryKey: sectionsKeys.lists(courseId),
			});
			const previousData = queryClient.getQueryData(
				sectionsKeys.lists(courseId),
			);
			return { previousData };
		},
		onError: (_err, _orders, context) => {
			if (context?.previousData) {
				queryClient.setQueryData(
					sectionsKeys.lists(courseId),
					context.previousData,
				);
			}
		},
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: coursesKeys.detail(courseId),
			});
			if (onSuccessCallback) onSuccessCallback();
		},
		onSettled: () => {
			queryClient.invalidateQueries({
				queryKey: sectionsKeys.lists(courseId),
			});
		},
	});
}
