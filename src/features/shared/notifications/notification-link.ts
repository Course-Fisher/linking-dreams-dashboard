import type { INotification } from "./types";

type Role = "admin" | "instructor" | "student";

const MODULE_TYPES = new Set([
	"module_published",
	"module_query",
	"module_assignment_submitted",
	"module_live_started",
	"module_live_reminder",
	"class_cancelled",
	"student_checked_in",
]);

function moduleLink(notification: INotification, base: "admin" | "instructor") {
	const target = notification.target;
	if (!target?.courseId) return null;
	if (target.type === "module") {
		return {
			to: `/${base}/courses/$courseId/modules/$moduleId`,
			params: {
				courseId: String(target.courseId),
				moduleId: String(target.id),
			},
		} as const;
	}
	return {
		to: `/${base}/courses/$courseId/edit`,
		params: { courseId: String(target.courseId) },
		search: { tab: "liveClasses" },
	} as const;
}

export function resolveNotificationLink(
	notification: INotification,
	role: Role,
) {
	const id = notification.relatedId;
	if (id == null) return null;

	if (role === "student") return null;

	if (
		MODULE_TYPES.has(notification.type) ||
		notification.type.startsWith("module_")
	) {
		return moduleLink(notification, role);
	}

	const courseId = String(notification.target?.courseId ?? id);

	if (role === "admin") {
		switch (notification.type) {
			case "enrollment":
			case "course_completed":
				return {
					to: "/admin/enrollments",
					search: { enrollmentId: String(id) },
				} as const;
			case "transaction_initiated":
			case "transaction_completed":
			case "transaction_rejected":
				return {
					to: "/admin/transactions",
					search: { transactionId: String(id) },
				} as const;
			case "refund_requested":
			case "refund_approved":
			case "refund_rejected":
				return {
					to: "/admin/refunds",
					search: { refundId: String(id) },
				} as const;
			case "course_rejected":
			case "course_review_reply":
			case "course_review_submitted":
				return {
					to: "/admin/courses/$courseId/edit",
					params: { courseId },
					search: { tab: "review" },
				} as const;
			case "course_published":
			case "course_unpublished":
			case "course_price_split":
			case "review":
				return {
					to: "/admin/courses/$courseId/edit",
					params: { courseId },
				} as const;
			case "instructor_application":
			case "instructor_approved":
				return {
					to: "/admin/instructors/$instructorId",
					params: { instructorId: String(id) },
				} as const;
			case "offer_responded":
				return { to: "/admin/offer-responses" } as const;
			case "payout_released":
				return { to: "/admin/finance/balance-history" } as const;
			default:
				return null;
		}
	}

	switch (notification.type) {
		case "enrollment":
		case "course_completed":
			return {
				to: "/instructor/enrollments",
				search: { enrollmentId: String(id) },
			} as const;
		case "course_rejected":
		case "course_review_reply":
			return {
				to: "/instructor/courses/$courseId/edit",
				params: { courseId },
				search: { tab: "review" },
			} as const;
		case "course_published":
		case "course_unpublished":
		case "course_price_split":
		case "review":
			return {
				to: "/instructor/courses/$courseId/edit",
				params: { courseId },
			} as const;
		case "transaction_initiated":
		case "transaction_completed":
		case "refund_requested":
			return { to: "/instructor/finance/earnings" } as const;
		case "payout_released":
			return { to: "/instructor/finance/balance-history" } as const;
		default:
			return null;
	}
}
