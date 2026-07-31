import type { IPagedResponse } from "#/features/shared/enrollments/types";
import { axiosInstance } from "#/lib/api-client";
import { CHAT_PAGE_SIZE } from "./constants";
import type { IChatMember, IChatMessageRow, IChatUnread } from "./types";

export async function getChatMessages(
	courseId: string,
	params: { page?: number; limit?: number } = {},
) {
	const { data } = await axiosInstance.get<IPagedResponse<IChatMessageRow>>(
		`/courses/${courseId}/chat/messages`,
		{ params: { limit: CHAT_PAGE_SIZE, ...params } },
	);
	return data;
}

export async function sendChatMessage(
	courseId: string,
	payload: { body: string; parentId?: number; files?: File[] },
) {
	const form = new FormData();
	form.append("body", payload.body);
	if (payload.parentId !== undefined) {
		form.append("parentId", String(payload.parentId));
	}
	for (const file of payload.files ?? []) form.append("files", file);

	const { data } = await axiosInstance.post<IChatMessageRow>(
		`/courses/${courseId}/chat/messages`,
		form,
		{ headers: { "Content-Type": "multipart/form-data" } },
	);
	return data;
}

export async function updateChatMessage(
	courseId: string,
	messageId: number,
	body: string,
) {
	const { data } = await axiosInstance.patch<IChatMessageRow>(
		`/courses/${courseId}/chat/messages/${messageId}`,
		{ body },
	);
	return data;
}

export async function deleteChatMessage(courseId: string, messageId: number) {
	const { data } = await axiosInstance.delete<{ message: string }>(
		`/courses/${courseId}/chat/messages/${messageId}`,
	);
	return data;
}

export async function markChatRead(
	courseId: string,
	lastReadMessageId: number,
) {
	const { data } = await axiosInstance.post<IChatUnread>(
		`/courses/${courseId}/chat/read`,
		{ lastReadMessageId },
	);
	return data;
}

export async function getChatUnreadForCourse(courseId: string) {
	const { data } = await axiosInstance.get<IChatUnread>(
		`/courses/${courseId}/chat/unread`,
	);
	return data;
}

export async function getChatUnread() {
	const { data } = await axiosInstance.get<IChatUnread[]>("/chat/unread");
	return data;
}

export async function getChatMembers(courseId: string) {
	const { data } = await axiosInstance.get<IPagedResponse<IChatMember>>(
		`/courses/${courseId}/chat/members`,
		{ params: { limit: 100 } },
	);
	return data;
}
