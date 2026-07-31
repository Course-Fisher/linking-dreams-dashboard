import {
	type InfiniteData,
	useMutation,
	useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";
import type { IPagedResponse } from "#/features/shared/enrollments/types";
import { authClient } from "#/lib/auth-client";
import { forumsKeys, type ThreadType } from "./constants";
import type { IPostPayload, IReportPayload } from "./schema";
import {
	createPost,
	createThread,
	deletePost,
	deleteThread,
	hideContent,
	moderateThread,
	reportContent,
	resolveReport,
	setPostVote,
	setThreadVote,
	updatePost,
	updateThread,
} from "./services";
import type { IForumThread, IForumThreadListItem } from "./types";

type ThreadListCache = InfiniteData<IPagedResponse<IForumThreadListItem>>;

function useForumInvalidator(courseId: string, threadId?: string) {
	const queryClient = useQueryClient();
	return () => {
		queryClient.invalidateQueries({
			queryKey: forumsKeys.threads(courseId),
		});
		if (threadId) {
			queryClient.invalidateQueries({
				queryKey: forumsKeys.thread(threadId),
			});
		}
	};
}

export function useCreateThread(
	courseId: string,
	onSuccessCallback?: () => void,
) {
	const invalidate = useForumInvalidator(courseId);
	return useMutation({
		mutationFn: (payload: {
			title: string;
			body: string;
			type: ThreadType;
			sectionId?: string;
			files?: File[];
		}) => createThread(courseId, payload),
		onSuccess: () => {
			toast.success("Thread posted");
			invalidate();
			onSuccessCallback?.();
		},
	});
}

export function useUpdateThread(courseId: string, threadId: string) {
	const invalidate = useForumInvalidator(courseId, threadId);
	return useMutation({
		mutationFn: (payload: {
			title?: string;
			body?: string;
			type?: ThreadType;
		}) => updateThread(threadId, payload),
		onSuccess: () => {
			toast.success("Thread updated");
			invalidate();
		},
	});
}

export function useDeleteThread(
	courseId: string,
	onSuccessCallback?: () => void,
) {
	const invalidate = useForumInvalidator(courseId);
	return useMutation({
		mutationFn: (threadId: string) => deleteThread(threadId),
		onSuccess: () => {
			toast.success("Thread removed");
			invalidate();
			onSuccessCallback?.();
		},
	});
}

export function useToggleThreadVote(courseId: string, threadId: string) {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (upvoted: boolean) => setThreadVote(threadId, upvoted),
		onMutate: async (upvoted) => {
			const listKey = forumsKeys.threads(courseId);
			const detailKey = forumsKeys.thread(threadId);
			await Promise.all([
				queryClient.cancelQueries({ queryKey: listKey }),
				queryClient.cancelQueries({ queryKey: detailKey }),
			]);

			const previousLists = queryClient.getQueriesData<ThreadListCache>({
				queryKey: listKey,
			});
			const previousDetail = queryClient.getQueryData<IForumThread>(detailKey);

			const patch = <T extends { id: number; upvoteCount: number }>(row: T) =>
				row.id === Number(threadId)
					? {
							...row,
							hasUpvoted: upvoted,
							upvoteCount: Math.max(0, row.upvoteCount + (upvoted ? 1 : -1)),
						}
					: row;

			for (const [key, cache] of previousLists) {
				if (!cache) continue;
				queryClient.setQueryData<ThreadListCache>(key, {
					...cache,
					pages: cache.pages.map((page) => ({
						...page,
						data: page.data.map(patch),
					})),
				});
			}
			if (previousDetail) {
				queryClient.setQueryData<IForumThread>(
					detailKey,
					patch(previousDetail),
				);
			}

			return { previousLists, previousDetail, detailKey };
		},
		onError: (_error, _vars, context) => {
			for (const [key, cache] of context?.previousLists ?? []) {
				queryClient.setQueryData(key, cache);
			}
			if (context?.previousDetail) {
				queryClient.setQueryData(context.detailKey, context.previousDetail);
			}
		},
		onSettled: () => {
			queryClient.invalidateQueries({ queryKey: forumsKeys.threads(courseId) });
			queryClient.invalidateQueries({ queryKey: forumsKeys.thread(threadId) });
		},
	});
}

export function useTogglePostVote(threadId: string) {
	const queryClient = useQueryClient();
	const detailKey = forumsKeys.thread(threadId);

	return useMutation({
		mutationFn: ({ postId, upvoted }: { postId: number; upvoted: boolean }) =>
			setPostVote(String(postId), upvoted),
		onMutate: async ({ postId, upvoted }) => {
			await queryClient.cancelQueries({ queryKey: detailKey });
			const previous = queryClient.getQueryData<IForumThread>(detailKey);

			if (previous) {
				queryClient.setQueryData<IForumThread>(detailKey, {
					...previous,
					posts: previous.posts.map((post) =>
						post.id === postId
							? {
									...post,
									hasUpvoted: upvoted,
									upvoteCount: Math.max(
										0,
										post.upvoteCount + (upvoted ? 1 : -1),
									),
								}
							: post,
					),
				});
			}
			return { previous };
		},
		onError: (_error, _vars, context) => {
			if (context?.previous) {
				queryClient.setQueryData(detailKey, context.previous);
			}
		},
		onSettled: () => {
			queryClient.invalidateQueries({ queryKey: detailKey });
		},
	});
}

export function useCreatePost(
	threadId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	const detailKey = forumsKeys.thread(threadId);
	const { data: session } = authClient.useSession();

	return useMutation({
		mutationFn: (
			payload: IPostPayload & { parentId?: number; files?: File[] },
		) => createPost(threadId, payload),
		onMutate: async (payload) => {
			await queryClient.cancelQueries({ queryKey: detailKey });
			const previous = queryClient.getQueryData<IForumThread>(detailKey);

			if (previous && session?.user) {
				const parent = payload.parentId
					? previous.posts.find((post) => post.id === payload.parentId)
					: undefined;
				const now = new Date().toISOString();

				queryClient.setQueryData<IForumThread>(detailKey, {
					...previous,
					replyCount: previous.replyCount + 1,
					posts: [
						...previous.posts,
						{
							id: -Date.now(),
							threadId: previous.id,
							parentId: payload.parentId ?? null,
							depth: parent ? parent.depth + 1 : 0,
							body: payload.body,
							isAnswer: false,
							isHidden: false,
							upvoteCount: 0,
							hasUpvoted: false,
							createdAt: now,
							updatedAt: now,
							author: {
								id: session.user.id,
								name: session.user.name,
								image: session.user.image,
							},
							files: [],
						},
					],
				});
			}
			return { previous };
		},
		onError: (_error, _vars, context) => {
			if (context?.previous) {
				queryClient.setQueryData(detailKey, context.previous);
			}
		},
		onSuccess: () => onSuccessCallback?.(),
		onSettled: () => {
			queryClient.invalidateQueries({ queryKey: detailKey });
			queryClient.invalidateQueries({ queryKey: forumsKeys.all });
		},
	});
}

export function useUpdatePost(threadId: string) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: ({
			postId,
			...payload
		}: {
			postId: number;
			body?: string;
			isAnswer?: boolean;
		}) => updatePost(String(postId), payload),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: forumsKeys.thread(threadId) });
		},
	});
}

export function useDeletePost(threadId: string) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (postId: number) => deletePost(String(postId)),
		onSuccess: () => {
			toast.success("Reply removed");
			queryClient.invalidateQueries({ queryKey: forumsKeys.thread(threadId) });
		},
	});
}

export function useReportContent(onSuccessCallback?: () => void) {
	return useMutation({
		mutationFn: ({
			targetType,
			targetId,
			...payload
		}: IReportPayload & { targetType: "thread" | "post"; targetId: number }) =>
			reportContent(targetType, String(targetId), payload),
		onSuccess: () => {
			toast.success("Reported, a moderator will take a look");
			onSuccessCallback?.();
		},
	});
}

export function useModerateThread(courseId: string, threadId: string) {
	const invalidate = useForumInvalidator(courseId, threadId);
	return useMutation({
		mutationFn: (payload: { isPinned?: boolean; isLocked?: boolean }) =>
			moderateThread(threadId, payload),
		onSuccess: (_data, payload) => {
			toast.success(
				payload.isPinned !== undefined
					? payload.isPinned
						? "Thread pinned"
						: "Thread unpinned"
					: payload.isLocked
						? "Thread locked"
						: "Thread unlocked",
			);
			invalidate();
		},
	});
}

export function useHideContent(courseId: string, threadId?: string) {
	const invalidate = useForumInvalidator(courseId, threadId);
	return useMutation({
		mutationFn: ({
			targetType,
			targetId,
			...payload
		}: {
			targetType: "thread" | "post";
			targetId: number;
			isHidden: boolean;
			reason?: string;
		}) => hideContent(targetType, String(targetId), payload),
		onSuccess: (_data, payload) => {
			toast.success(payload.isHidden ? "Content hidden" : "Content restored");
			invalidate();
		},
	});
}

export function useResolveReport(onSuccessCallback?: () => void) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: ({
			reportId,
			...payload
		}: {
			reportId: number;
			action: "hide" | "dismiss" | "delete";
			note?: string;
		}) => resolveReport(String(reportId), payload),
		onSuccess: () => {
			toast.success("Report resolved");
			queryClient.invalidateQueries({ queryKey: forumsKeys.all });
			onSuccessCallback?.();
		},
	});
}
