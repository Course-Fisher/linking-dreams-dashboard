import { useMutation, useQueryClient } from "@tanstack/react-query";
import { usePersona } from "#/features/shared/organization/current-access-context";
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
	const persona = usePersona();
	return useMutation({
		mutationFn: (data: ICreateAssignmentPayload) =>
			createAssignment(persona, lessonId, data),
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: assignmentsKeys.lessonLists(persona, lessonId),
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
	const persona = usePersona();
	return useMutation({
		mutationFn: ({
			id,
			data,
		}: {
			id: string;
			data: IUpdateAssignmentPayload;
		}) => updateAssignment(persona, id, data),
		onSuccess: (result) => {
			queryClient.invalidateQueries({
				queryKey: assignmentsKeys.detail(persona, result.id),
			});
			queryClient.invalidateQueries({
				queryKey: assignmentsKeys.lessonLists(persona, lessonId),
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
	const persona = usePersona();
	return useMutation({
		mutationFn: (id: string) => deleteAssignment(persona, id),
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: assignmentsKeys.lessonLists(persona, lessonId),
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
	const persona = usePersona();
	return useMutation({
		mutationFn: (orders: { id: number; order: number }[]) =>
			reorderAssignments(persona, lessonId, orders),
		onMutate: async () => {
			await queryClient.cancelQueries({
				queryKey: assignmentsKeys.lessonLists(persona, lessonId),
			});
			const previousData = queryClient.getQueryData(
				assignmentsKeys.lessonLists(persona, lessonId),
			);
			return { previousData };
		},
		onError: (_err, _orders, context) => {
			if (context?.previousData) {
				queryClient.setQueryData(
					assignmentsKeys.lessonLists(persona, lessonId),
					context.previousData,
				);
			}
		},
		onSuccess: () => {
			onSuccessCallback?.();
		},
		onSettled: () => {
			queryClient.invalidateQueries({
				queryKey: assignmentsKeys.lessonLists(persona, lessonId),
			});
		},
	});
}
