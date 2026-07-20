import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { moduleQueriesKeys } from "./constants";
import type {
	ICreateModuleQueryPayload,
	IReplyModuleQueryPayload,
} from "./schema";
import {
	createModuleQuery,
	replyModuleQuery,
	resolveModuleQuery,
} from "./services";

function useModuleQueryInvalidator(moduleId: string, queryId?: string) {
	const queryClient = useQueryClient();
	return () => {
		queryClient.invalidateQueries({
			queryKey: moduleQueriesKeys.moduleLists(moduleId),
		});
		queryClient.invalidateQueries({
			queryKey: moduleQueriesKeys.mine(moduleId),
		});
		if (queryId) {
			queryClient.invalidateQueries({
				queryKey: moduleQueriesKeys.detail(queryId),
			});
		}
	};
}

export function useCreateModuleQuery(
	moduleId: string,
	onSuccessCallback?: () => void,
) {
	const invalidate = useModuleQueryInvalidator(moduleId);
	return useMutation({
		mutationFn: (payload: ICreateModuleQueryPayload) =>
			createModuleQuery(moduleId, payload),
		onSuccess: () => {
			invalidate();
			onSuccessCallback?.();
		},
	});
}

export function useReplyModuleQuery(
	moduleId: string,
	queryId: string,
	onSuccessCallback?: () => void,
) {
	const invalidate = useModuleQueryInvalidator(moduleId, queryId);
	return useMutation({
		mutationFn: (payload: IReplyModuleQueryPayload) =>
			replyModuleQuery(queryId, payload),
		onSuccess: () => {
			invalidate();
			onSuccessCallback?.();
		},
	});
}

export function useResolveModuleQuery(moduleId: string, queryId: string) {
	const invalidate = useModuleQueryInvalidator(moduleId, queryId);
	return useMutation({
		mutationFn: (isResolved: boolean) =>
			resolveModuleQuery(queryId, isResolved),
		onSuccess: () => {
			toast.success("Thread updated");
			invalidate();
		},
	});
}
