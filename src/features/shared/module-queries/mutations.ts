import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { usePersona } from "#/features/shared/organization/current-access-context";
import { authClient } from "#/lib/auth-client";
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
import type { IModuleQueryThread } from "./types";

function useModuleQueryInvalidator(moduleId: string, queryId?: string) {
	const queryClient = useQueryClient();
	const persona = usePersona();
	return () => {
		queryClient.invalidateQueries({
			queryKey: moduleQueriesKeys.moduleLists(persona, moduleId),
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
	const queryClient = useQueryClient();
	const invalidate = useModuleQueryInvalidator(moduleId, queryId);
	const { data: session } = authClient.useSession();

	return useMutation({
		mutationFn: (payload: IReplyModuleQueryPayload) =>
			replyModuleQuery(queryId, payload),
		onMutate: async (payload) => {
			const key = moduleQueriesKeys.detail(queryId);
			await queryClient.cancelQueries({ queryKey: key });
			const previous = queryClient.getQueryData<IModuleQueryThread>(key);

			if (previous && session?.user) {
				queryClient.setQueryData<IModuleQueryThread>(key, {
					...previous,
					messages: [
						...(previous.messages ?? []),
						{
							id: `optimistic-${previous.messages?.length ?? 0}`,
							queryId,
							authorId: session.user.id,
							author: {
								id: session.user.id,
								name: session.user.name,
								image: session.user.image,
							},
							body: payload.body,
							createdAt: new Date().toISOString(),
						},
					],
				});
			}
			return { previous };
		},
		onError: (_error, _payload, context) => {
			if (context?.previous) {
				queryClient.setQueryData(
					moduleQueriesKeys.detail(queryId),
					context.previous,
				);
			}
		},
		onSuccess: () => onSuccessCallback?.(),
		onSettled: () => invalidate(),
	});
}

export function useResolveModuleQuery(moduleId: string, queryId: string) {
	const invalidate = useModuleQueryInvalidator(moduleId, queryId);
	const persona = usePersona();
	return useMutation({
		mutationFn: (isResolved: boolean) =>
			resolveModuleQuery(persona, queryId, isResolved),
		onSuccess: () => {
			toast.success("Thread updated");
			invalidate();
		},
	});
}
