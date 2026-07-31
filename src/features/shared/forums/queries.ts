import { infiniteQueryOptions, queryOptions } from "@tanstack/react-query";
import { forumsKeys } from "./constants";
import {
	getReports,
	getThread,
	getThreads,
	type IThreadListParams,
} from "./services";

export const getForumThreadsOptions = (
	courseId: string,
	params: IThreadListParams = {},
) =>
	infiniteQueryOptions({
		queryKey: forumsKeys.threads(courseId, params),
		queryFn: ({ pageParam }) =>
			getThreads(courseId, { ...params, page: pageParam }),
		initialPageParam: 1,
		getNextPageParam: (lastPage, allPages) =>
			lastPage.hasMore ? allPages.length + 1 : undefined,
		enabled: courseId.length > 0,
	});

export const getRecentThreadsOptions = (courseId: string, limit = 5) =>
	queryOptions({
		queryKey: forumsKeys.threads(courseId, { limit, recent: true }),
		queryFn: () => getThreads(courseId, { limit }),
		enabled: courseId.length > 0,
	});

export const getForumThreadOptions = (threadId: string) =>
	queryOptions({
		queryKey: forumsKeys.thread(threadId),
		queryFn: () => getThread(threadId),
		enabled: threadId.length > 0,
	});

export const getForumReportsOptions = (params: {
	page?: number;
	limit?: number;
	status?: "open" | "actioned" | "dismissed";
	courseId?: number;
}) =>
	queryOptions({
		queryKey: forumsKeys.reports(params),
		queryFn: () => getReports(params),
	});
