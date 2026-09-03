import type { IPagedResponse } from "#/features/shared/enrollments/types";
import { axiosInstance } from "#/lib/api-client";
import { type Persona, personaPath } from "#/lib/persona";
import type { IPaginatedResponse } from "#/types";
import {
	CHAT_COURSES_LIMIT,
	CHAT_PAGE_SIZE,
	MEMBERS_PAGE_SIZE,
} from "./constants";
import type {
	IChatCourse,
	IChatMember,
	IChatMessageRow,
	IChatUnread,
} from "./types";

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
	payload: { body: string; files?: File[] },
) {
	const form = new FormData();
	form.append("body", payload.body);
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

export async function getChatMembers(
	courseId: string,
	params: { page?: number; limit?: number } = {},
) {
	const { data } = await axiosInstance.get<IPagedResponse<IChatMember>>(
		`/courses/${courseId}/chat/members`,
		{ params: { limit: MEMBERS_PAGE_SIZE, ...params } },
	);
	return data;
}

export async function fetchChatCourses(persona: Persona) {
	const { data } = await axiosInstance.get<IPaginatedResponse<IChatCourse>>(
		personaPath(persona, "/dashboard/courses"),
		{ params: { limit: CHAT_COURSES_LIMIT } },
	);
	return data.data;
}
