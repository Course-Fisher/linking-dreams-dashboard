import { useQuery } from "@tanstack/react-query";
import { getUnreadByTypeOptions } from "./queries";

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
