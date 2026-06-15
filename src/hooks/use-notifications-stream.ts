import { fetchEventSource } from "@microsoft/fetch-event-source";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { toast } from "sonner";
import { notificationsKeys } from "#/features/shared/notifications/constants";
import { API_BASE_URL } from "#/lib/api-client";

export function useNotificationsStream() {
	const queryClient = useQueryClient();

	useEffect(() => {
		const controller = new AbortController();

		fetchEventSource(`${API_BASE_URL}/notifications/stream`, {
			credentials: "include",
			signal: controller.signal,
			onmessage(ev) {
				if (ev.event === "heartbeat") return;
				try {
					const notification = JSON.parse(ev.data) as { message: string };
					queryClient.invalidateQueries({ queryKey: notificationsKeys.all });
					toast.info("New Notification", {
						description: notification.message,
					});
				} catch {
					// ignore malformed frames
				}
			},
			onerror(err) {
				// throwing causes fetchEventSource to retry with exponential backoff
				throw err;
			},
		});

		return () => controller.abort();
	}, [queryClient]);
}
