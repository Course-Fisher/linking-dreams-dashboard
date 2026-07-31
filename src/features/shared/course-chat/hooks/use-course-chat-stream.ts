import { fetchEventSource } from "@microsoft/fetch-event-source";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { API_BASE_URL } from "#/lib/api-client";
import { courseChatKeys } from "../constants";
import {
	type ChatCache,
	patchMessage,
	prependMessage,
	removeMessage,
} from "../mutations";
import type { IChatDeletedEvent, IChatMessageRow } from "../types";

export function useCourseChatStream(courseId: string) {
	const queryClient = useQueryClient();
	const hasOpenedRef = useRef(false);

	useEffect(() => {
		if (!courseId) return;

		const controller = new AbortController();
		const messagesKey = courseChatKeys.messages(courseId);

		fetchEventSource(`${API_BASE_URL}/courses/${courseId}/chat/stream`, {
			credentials: "include",
			signal: controller.signal,
			onopen: async () => {
				if (hasOpenedRef.current) {
					queryClient.invalidateQueries({ queryKey: messagesKey });
					queryClient.invalidateQueries({
						queryKey: courseChatKeys.unreadForCourse(courseId),
					});
				}
				hasOpenedRef.current = true;
			},
			onmessage(event) {
				if (event.event === "heartbeat") return;

				try {
					const cache = queryClient.getQueryData<ChatCache>(messagesKey);
					if (!cache) return;

					if (event.event === "message.deleted") {
						const payload = JSON.parse(event.data) as IChatDeletedEvent;
						queryClient.setQueryData(
							messagesKey,
							removeMessage(cache, payload.id),
						);
						return;
					}

					const message = JSON.parse(event.data) as IChatMessageRow;

					if (event.event === "message.updated") {
						queryClient.setQueryData(messagesKey, patchMessage(cache, message));
						return;
					}

					queryClient.setQueryData(messagesKey, prependMessage(cache, message));
					queryClient.invalidateQueries({
						queryKey: courseChatKeys.unreadForCourse(courseId),
					});
				} catch {
				}
			},
			onerror(error) {
				throw error;
			},
		});

		return () => controller.abort();
	}, [courseId, queryClient]);
}
