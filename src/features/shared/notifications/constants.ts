import type { NotificationType } from "./types";

export const notificationsKeys = {
	all: ["notifications"] as const,
	// Params-less prefix used for invalidation; `list(params)` is the leaf the
	// query stores under. Keeping the prefix separate lets `invalidateQueries`
	// (which prefix-matches) hit every parametrized list, e.g. `{ limit: 20 }`.
	lists: () => [...notificationsKeys.all, "list"] as const,
	list: (params?: Record<string, unknown>) =>
		[...notificationsKeys.lists(), params] as const,
	unreadCount: () => [...notificationsKeys.all, "unread"] as const,
	detail: (id: string) => [...notificationsKeys.all, "detail", id] as const,
};

export interface NotificationTypeMeta {
	label: string;
	/** Light, mutually-distinct badge background + text (with dark variants). */
	className: string;
}

/**
 * Single source of truth for how each notification type is labelled and
 * coloured across the dashboard (badges in the bell, the type filter, etc.).
 * Each type gets its own light background hue so they are easy to tell apart.
 */
export const NOTIFICATION_TYPE_META: Record<
	NotificationType,
	NotificationTypeMeta
> = {
	announcement: {
		label: "Announcement",
		className:
			"bg-blue-100/10 text-blue-800 dark:bg-blue-900/10 dark:text-blue-200",
	},
	review: {
		label: "Review",
		className:
			"bg-purple-100/10 text-purple-800 dark:bg-purple-900/10 dark:text-purple-200",
	},
	enrollment: {
		label: "Enrollment",
		className:
			"bg-green-100/10 text-green-800 dark:bg-green-900/10 dark:text-green-200",
	},
	course_published: {
		label: "Course Published",
		className:
			"bg-cyan-100/10 text-cyan-800 dark:bg-cyan-900/10 dark:text-cyan-200",
	},
	course_unpublished: {
		label: "Course Unpublished",
		className:
			"bg-rose-100/10 text-rose-800 dark:bg-rose-900/10 dark:text-rose-200",
	},
	course_completed: {
		label: "Course Completed",
		className:
			"bg-emerald-100/10 text-emerald-800 dark:bg-emerald-900/10 dark:text-emerald-200",
	},
	transaction_initiated: {
		label: "Payment Requested",
		className:
			"bg-yellow-100/10 text-yellow-800 dark:bg-yellow-900/10 dark:text-yellow-200",
	},
	transaction_completed: {
		label: "Payment Verified",
		className:
			"bg-orange-100/10 text-orange-800 dark:bg-orange-900/10 dark:text-orange-200",
	},
	welcome: {
		label: "Welcome",
		className:
			"bg-pink-100/10 text-pink-800 dark:bg-pink-900/10 dark:text-pink-200",
	},
	instructor_application: {
		label: "Instructor Application",
		className:
			"bg-amber-100/10 text-amber-800 dark:bg-amber-900/10 dark:text-amber-200",
	},
	instructor_approved: {
		label: "Instructor Approved",
		className:
			"bg-teal-100/10 text-teal-800 dark:bg-teal-900/10 dark:text-teal-200",
	},
	certificate_issued: {
		label: "Certificate Issued",
		className:
			"bg-indigo-100/10 text-indigo-800 dark:bg-indigo-900/10 dark:text-indigo-200",
	},
	quiz_passed: {
		label: "Quiz Passed",
		className:
			"bg-lime-100/10 text-lime-800 dark:bg-lime-900/10 dark:text-lime-200",
	},
	qa_question: {
		label: "New Question",
		className:
			"bg-sky-100/10 text-sky-800 dark:bg-sky-900/10 dark:text-sky-200",
	},
	qa_answer: {
		label: "New Answer",
		className:
			"bg-violet-100/10 text-violet-800 dark:bg-violet-900/10 dark:text-violet-200",
	},
	student_checked_in: {
		label: "Student Checked In",
		className:
			"bg-fuchsia-100/10 text-fuchsia-800 dark:bg-fuchsia-900/10 dark:text-fuchsia-200",
	},
};

/** Ordered list of every notification type, used to build the type filter. */
export const NOTIFICATION_TYPES = Object.keys(
	NOTIFICATION_TYPE_META,
) as NotificationType[];

/** Fallback badge styling for any unknown / future notification type. */
export const NOTIFICATION_TYPE_FALLBACK: NotificationTypeMeta = {
	label: "Notification",
	className:
		"bg-gray-100/10 text-gray-800 dark:bg-gray-800/10 dark:text-gray-200",
};
