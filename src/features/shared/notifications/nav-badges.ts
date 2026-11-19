import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { notificationsKeys } from "./constants";
import { getUnreadByTypeOptions } from "./queries";
import { markNotificationTypesRead } from "./services";

const TYPES_BY_RESOURCE: Record<string, readonly string[]> = {
	transactions: [
		"transaction_initiated",
		"transaction_completed",
		"transaction_rejected",
	],
	refunds: ["refund_requested", "refund_approved", "refund_rejected"],
	enrollments: ["enrollment"],
	courses: [
		"course_review_submitted",
		"course_review_reply",
		"course_price_split",
		"course_rejected",
		"course_published",
		"offer_responded",
		"module_query",
		"module_assignment_submitted",
		"class_cancelled",
	],
	instructors: ["instructor_application"],
	finance: ["payout_released"],
	reviews: ["review"],
	forums: ["forum_reported", "forum_thread", "forum_reply"],
	students: ["student_checked_in", "qa_question"],
	chat: ["chat_message"],
};

export function useNavUnreadCounts(): (resource?: string) => number {
	const { data } = useQuery(getUnreadByTypeOptions());
	const counts = data?.counts ?? {};

	return (resource) => {
		if (!resource) return 0;
		return (TYPES_BY_RESOURCE[resource] ?? []).reduce(
			(sum, type) => sum + (counts[type] ?? 0),
			0,
		);
	};
}

export function useClearNavUnread(resource?: string, active?: boolean) {
	const queryClient = useQueryClient();
	const { data } = useQuery(getUnreadByTypeOptions());
	const types = resource ? (TYPES_BY_RESOURCE[resource] ?? []) : [];
	const unread = types.reduce(
		(sum, type) => sum + (data?.counts?.[type] ?? 0),
		0,
	);
	const shouldClear = !!active && unread > 0;

	useEffect(() => {
		if (!shouldClear || !resource) return;
		const pending = TYPES_BY_RESOURCE[resource] ?? [];
		markNotificationTypesRead(pending).then(() => {
			queryClient.invalidateQueries({
				queryKey: notificationsKeys.unreadCount(),
			});
			queryClient.invalidateQueries({ queryKey: notificationsKeys.lists() });
		});
	}, [shouldClear, resource, queryClient]);
}
