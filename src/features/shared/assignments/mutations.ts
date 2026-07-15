import { useMutation, useQueryClient } from "@tanstack/react-query";
import { assignmentsKeys } from "./constants";
import type {
	ICreateAssignmentPayload,
	IUpdateAssignmentPayload,
} from "./schema";
import {
	createAssignment,
	deleteAssignment,
	reorderAssignments,
	updateAssignment,
} from "./services";

export function useCreateAssignment(
	lessonId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data: ICreateAssignmentPayload) =>
			createAssignment(lessonId, data),
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: assignmentsKeys.lessonLists(lessonId),
			});
			onSuccessCallback?.();
		},
	});
}

export function useUpdateAssignment(
	lessonId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: ({
			id,
			data,
		}: {
			id: string;
			data: IUpdateAssignmentPayload;
		}) => updateAssignment(id, data),
		onSuccess: (result) => {
			queryClient.invalidateQueries({
				queryKey: assignmentsKeys.detail(result.id),
			});
			queryClient.invalidateQueries({
				queryKey: assignmentsKeys.lessonLists(lessonId),
			});
			onSuccessCallback?.();
		},
	});
}

export function useDeleteAssignment(
	lessonId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (id: string) => deleteAssignment(id),
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: assignmentsKeys.lessonLists(lessonId),
			});
			onSuccessCallback?.();
		},
	});
}

export function useReorderAssignments(
	lessonId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (orders: { id: number; order: number }[]) =>
			reorderAssignments(lessonId, orders),
		onMutate: async () => {
			await queryClient.cancelQueries({
				queryKey: assignmentsKeys.lessonLists(lessonId),
			});
			const previousData = queryClient.getQueryData(
				assignmentsKeys.lessonLists(lessonId),
			);
			return { previousData };
		},
		onError: (_err, _orders, context) => {
			if (context?.previousData) {
				queryClient.setQueryData(
					assignmentsKeys.lessonLists(lessonId),
					context.previousData,
				);
			}
		},
		onSuccess: () => {
			onSuccessCallback?.();
		},
		onSettled: () => {
			queryClient.invalidateQueries({
				queryKey: assignmentsKeys.lessonLists(lessonId),
			});
		},
	});
}
