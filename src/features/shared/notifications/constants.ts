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
	/** Mutually-distinct badge background + text, tuned for light and dark. */
	className: string;
}

/**
 * Single source of truth for how each notification type is labelled and
 * coloured across the dashboard (badges in the bell, the type filter, etc.).
 *
 * Notification types are a *category* palette — the job is telling 16 types
 * apart, so each keeps its own hue rather than collapsing into the semantic
 * status tokens. Every entry follows one soft-badge shape: a pale tint + dark
 * text in light, a deep tint + lifted text in dark. Classes are written as
 * full literals (not built from a hue variable) so Tailwind's scanner emits
 * them. This replaces the previous `/10`-opacity fills, which rendered a
 * ~99%-white background — i.e. no visible badge — in both modes.
 */
export const NOTIFICATION_TYPE_META: Record<
	NotificationType,
	NotificationTypeMeta
> = {
	announcement: {
		label: "Announcement",
		className: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
	},
	review: {
		label: "Review",
		className:
			"bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300",
	},
	enrollment: {
		label: "Enrollment",
		className:
			"bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300",
	},
	course_published: {
		label: "Course Published",
		className: "bg-cyan-100 text-cyan-700 dark:bg-cyan-950 dark:text-cyan-300",
	},
	course_unpublished: {
		label: "Course Unpublished",
		className: "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300",
	},
	course_completed: {
		label: "Course Completed",
		className:
			"bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
	},
	transaction_initiated: {
		label: "Payment Requested",
		className:
			"bg-yellow-100 text-yellow-700 dark:bg-yellow-950 dark:text-yellow-300",
	},
	transaction_completed: {
		label: "Payment Verified",
		className:
			"bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300",
	},
	welcome: {
		label: "Welcome",
		className: "bg-pink-100 text-pink-700 dark:bg-pink-950 dark:text-pink-300",
	},
	instructor_application: {
		label: "Instructor Application",
		className:
			"bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
	},
	instructor_approved: {
		label: "Instructor Approved",
		className: "bg-teal-100 text-teal-700 dark:bg-teal-950 dark:text-teal-300",
	},
	certificate_issued: {
		label: "Certificate Issued",
		className:
			"bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300",
	},
	quiz_passed: {
		label: "Quiz Passed",
		className: "bg-lime-100 text-lime-700 dark:bg-lime-950 dark:text-lime-300",
	},
	qa_question: {
		label: "New Question",
		className: "bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300",
	},
	qa_answer: {
		label: "New Answer",
		className:
			"bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300",
	},
	student_checked_in: {
		label: "Student Checked In",
		className:
			"bg-fuchsia-100 text-fuchsia-700 dark:bg-fuchsia-950 dark:text-fuchsia-300",
	},
};

/** Ordered list of every notification type, used to build the type filter. */
export const NOTIFICATION_TYPES = Object.keys(
	NOTIFICATION_TYPE_META,
) as NotificationType[];

/** Fallback badge styling for any unknown / future notification type. */
export const NOTIFICATION_TYPE_FALLBACK: NotificationTypeMeta = {
	label: "Notification",
	className: "badge-neutral",
};
