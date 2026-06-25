import { useMutation, useQueryClient } from "@tanstack/react-query";
import { coursesKeys } from "#/features/shared/courses/constants";
import { sectionsKeys } from "./constants";
import {
	createSection,
	deleteSection,
	reorderSections,
	updateSection,
} from "./services";

export function useCreateSection(
	isAdmin: boolean,
	courseId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data: import("./schema").ICreateSectionPayload) =>
			createSection(isAdmin, courseId, data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: sectionsKeys.lists(courseId) });
			queryClient.invalidateQueries({ queryKey: coursesKeys.detail(courseId) });
			onSuccessCallback?.();
		},
	});
}

export function useUpdateSection(
	isAdmin: boolean,
	courseId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: ({
			id,
			data,
		}: {
			id: string;
			data: import("./schema").IUpdateSectionPayload;
		}) => updateSection(isAdmin, courseId, id, data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: sectionsKeys.lists(courseId) });
			queryClient.invalidateQueries({ queryKey: coursesKeys.detail(courseId) });
			onSuccessCallback?.();
		},
	});
}

export function useDeleteSection(
	isAdmin: boolean,
	courseId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (id: string) => deleteSection(isAdmin, courseId, id),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: sectionsKeys.lists(courseId) });
			queryClient.invalidateQueries({ queryKey: coursesKeys.detail(courseId) });
			onSuccessCallback?.();
		},
	});
}

export function useReorderSections(
	isAdmin: boolean,
	courseId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (orders: { id: number; order: number }[]) =>
			reorderSections(isAdmin, courseId, orders),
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
			queryClient.invalidateQueries({ queryKey: coursesKeys.detail(courseId) });
			onSuccessCallback?.();
		},
		onSettled: () => {
			queryClient.invalidateQueries({ queryKey: sectionsKeys.lists(courseId) });
		},
	});
}
