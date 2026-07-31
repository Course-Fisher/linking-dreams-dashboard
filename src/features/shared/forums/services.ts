import type { IPagedResponse } from "#/features/shared/enrollments/types";
import { axiosInstance } from "#/lib/api-client";
import type { ReportStatus, ThreadSort, ThreadType } from "./constants";
import type { IPostPayload, IReportPayload } from "./schema";
import type {
	IForumPost,
	IForumReport,
	IForumThread,
	IForumThreadListItem,
	IVoteResult,
} from "./types";

export interface IThreadListParams {
	page?: number;
	limit?: number;
	sectionId?: number;
	lessonId?: number;
	type?: ThreadType;
	sort?: ThreadSort;
	search?: string;
	includeHidden?: boolean;
}

export async function getThreads(courseId: string, params: IThreadListParams) {
	const { data } = await axiosInstance.get<
		IPagedResponse<IForumThreadListItem>
	>(`/courses/${courseId}/forum/threads`, { params });
	return data;
}

export async function getThread(threadId: string) {
	const { data } = await axiosInstance.get<IForumThread>(
		`/forum/threads/${threadId}`,
	);
	return data;
}

export async function createThread(
	courseId: string,
	payload: {
		title: string;
		body: string;
		type: ThreadType;
		sectionId?: string;
		files?: File[];
	},
) {
	const form = new FormData();
	form.append("title", payload.title);
	form.append("body", payload.body);
	form.append("type", payload.type);
	if (payload.sectionId) form.append("sectionId", payload.sectionId);
	for (const file of payload.files ?? []) form.append("files", file);

	const { data } = await axiosInstance.post<IForumThreadListItem>(
		`/courses/${courseId}/forum/threads`,
		form,
		{ headers: { "Content-Type": "multipart/form-data" } },
	);
	return data;
}

export async function updateThread(
	threadId: string,
	payload: { title?: string; body?: string; type?: ThreadType },
) {
	const { data } = await axiosInstance.patch<IForumThreadListItem>(
		`/forum/threads/${threadId}`,
		payload,
	);
	return data;
}

export async function deleteThread(threadId: string) {
	const { data } = await axiosInstance.delete<{ message: string }>(
		`/forum/threads/${threadId}`,
	);
	return data;
}

export async function setThreadVote(threadId: string, upvoted: boolean) {
	const path = `/forum/threads/${threadId}/vote`;
	const { data } = upvoted
		? await axiosInstance.post<IVoteResult>(path)
		: await axiosInstance.delete<IVoteResult>(path);
	return data;
}

export async function setPostVote(postId: string, upvoted: boolean) {
	const path = `/forum/posts/${postId}/vote`;
	const { data } = upvoted
		? await axiosInstance.post<IVoteResult>(path)
		: await axiosInstance.delete<IVoteResult>(path);
	return data;
}

export async function createPost(
	threadId: string,
	payload: IPostPayload & { parentId?: number; files?: File[] },
) {
	const form = new FormData();
	form.append("body", payload.body);
	if (payload.parentId !== undefined) {
		form.append("parentId", String(payload.parentId));
	}
	for (const file of payload.files ?? []) form.append("files", file);

	const { data } = await axiosInstance.post<IForumPost>(
		`/forum/threads/${threadId}/posts`,
		form,
		{ headers: { "Content-Type": "multipart/form-data" } },
	);
	return data;
}

export async function updatePost(
	postId: string,
	payload: { body?: string; isAnswer?: boolean },
) {
	const { data } = await axiosInstance.patch<IForumPost>(
		`/forum/posts/${postId}`,
		payload,
	);
	return data;
}

export async function deletePost(postId: string) {
	const { data } = await axiosInstance.delete<{ message: string }>(
		`/forum/posts/${postId}`,
	);
	return data;
}

export async function reportContent(
	targetType: "thread" | "post",
	targetId: string,
	payload: IReportPayload,
) {
	const segment = targetType === "thread" ? "threads" : "posts";
	const { data } = await axiosInstance.post<{ message: string }>(
		`/forum/${segment}/${targetId}/report`,
		payload.details ? payload : { reason: payload.reason },
	);
	return data;
}

export async function moderateThread(
	threadId: string,
	payload: { isPinned?: boolean; isLocked?: boolean },
) {
	const { data } = await axiosInstance.patch<IForumThreadListItem>(
		`/forum/threads/${threadId}/moderation`,
		payload,
	);
	return data;
}

export async function hideContent(
	targetType: "thread" | "post",
	targetId: string,
	payload: { isHidden: boolean; reason?: string },
) {
	const segment = targetType === "thread" ? "threads" : "posts";
	const { data } = await axiosInstance.patch(
		`/forum/${segment}/${targetId}/hide`,
		payload,
	);
	return data;
}

export async function getReports(params: {
	page?: number;
	limit?: number;
	status?: ReportStatus;
	courseId?: number;
}) {
	const { data } = await axiosInstance.get<IPagedResponse<IForumReport>>(
		"/forum/reports",
		{ params },
	);
	return data;
}

export async function resolveReport(
	reportId: string,
	payload: { action: "hide" | "dismiss" | "delete"; note?: string },
) {
	const { data } = await axiosInstance.patch(
		`/forum/reports/${reportId}`,
		payload,
	);
	return data;
}
