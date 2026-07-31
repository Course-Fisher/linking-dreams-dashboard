import {
	type InfiniteData,
	useMutation,
	useQueryClient,
} from "@tanstack/react-query";
import type { IPagedResponse } from "#/features/shared/enrollments/types";
import { authClient } from "#/lib/auth-client";
import { courseChatKeys } from "./constants";
import {
	deleteChatMessage,
	markChatRead,
	sendChatMessage,
	updateChatMessage,
} from "./services";
import type { IChatMessageRow } from "./types";

export type ChatCache = InfiniteData<IPagedResponse<IChatMessageRow>>;

export function prependMessage(cache: ChatCache, message: IChatMessageRow) {
	if (cache.pages.some((page) => page.data.some((m) => m.id === message.id))) {
		return cache;
	}
	const [first, ...rest] = cache.pages;
	if (!first) return cache;
	return {
		...cache,
		pages: [{ ...first, data: [message, ...first.data] }, ...rest],
	};
}

export function patchMessage(cache: ChatCache, message: IChatMessageRow) {
	return {
		...cache,
		pages: cache.pages.map((page) => ({
			...page,
			data: page.data.map((m) => (m.id === message.id ? message : m)),
		})),
	};
}

export function removeMessage(cache: ChatCache, messageId: number) {
	return {
		...cache,
		pages: cache.pages.map((page) => ({
			...page,
			data: page.data.filter((m) => m.id !== messageId),
		})),
	};
}

export function useSendChatMessage(courseId: string) {
	const queryClient = useQueryClient();
	const key = courseChatKeys.messages(courseId);
	const { data: session } = authClient.useSession();

	return useMutation({
		mutationFn: (payload: {
			body: string;
			parentId?: number;
			files?: File[];
		}) => sendChatMessage(courseId, payload),
		onMutate: async (payload) => {
			await queryClient.cancelQueries({ queryKey: key });
			const previous = queryClient.getQueryData<ChatCache>(key);

			if (previous && session?.user) {
				const parent = payload.parentId
					? previous.pages
							.flatMap((page) => page.data)
							.find((m) => m.id === payload.parentId)
					: undefined;
				const now = new Date().toISOString();

				queryClient.setQueryData<ChatCache>(
					key,
					prependMessage(previous, {
						id: -Date.now(),
						courseId: Number(courseId),
						authorId: session.user.id,
						author: {
							id: session.user.id,
							name: session.user.name,
							image: session.user.image,
						},
						body: payload.body,
						parentId: payload.parentId ?? null,
						parent: parent
							? {
									id: parent.id,
									body: parent.body,
									authorId: parent.authorId,
									author: parent.author,
								}
							: null,
						files: [],
						isEdited: false,
						editedAt: null,
						createdAt: now,
						updatedAt: now,
					}),
				);
			}
			return { previous };
		},
		onError: (_error, _vars, context) => {
			if (context?.previous) queryClient.setQueryData(key, context.previous);
		},
		onSuccess: (message) => {
			const cache = queryClient.getQueryData<ChatCache>(key);
			if (!cache) return;
			queryClient.setQueryData<ChatCache>(
				key,
				prependMessage(
					{
						...cache,
						pages: cache.pages.map((page) => ({
							...page,
							data: page.data.filter((m) => m.id > 0),
						})),
					},
					message,
				),
			);
		},
	});
}

export function useEditChatMessage(courseId: string) {
	const queryClient = useQueryClient();
	const key = courseChatKeys.messages(courseId);

	return useMutation({
		mutationFn: ({ messageId, body }: { messageId: number; body: string }) =>
			updateChatMessage(courseId, messageId, body),
		onSuccess: (message) => {
			const cache = queryClient.getQueryData<ChatCache>(key);
			if (cache) queryClient.setQueryData(key, patchMessage(cache, message));
		},
	});
}

export function useDeleteChatMessage(courseId: string) {
	const queryClient = useQueryClient();
	const key = courseChatKeys.messages(courseId);

	return useMutation({
		mutationFn: (messageId: number) => deleteChatMessage(courseId, messageId),
		onMutate: async (messageId) => {
			await queryClient.cancelQueries({ queryKey: key });
			const previous = queryClient.getQueryData<ChatCache>(key);
			if (previous) {
				queryClient.setQueryData(key, removeMessage(previous, messageId));
			}
			return { previous };
		},
		onError: (_error, _vars, context) => {
			if (context?.previous) queryClient.setQueryData(key, context.previous);
		},
	});
}

export function useMarkChatRead(courseId: string) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (lastReadMessageId: number) =>
			markChatRead(courseId, lastReadMessageId),
		onSuccess: (unread) => {
			queryClient.setQueryData(
				courseChatKeys.unreadForCourse(courseId),
				unread,
			);
			queryClient.invalidateQueries({ queryKey: courseChatKeys.unread() });
		},
	});
}
