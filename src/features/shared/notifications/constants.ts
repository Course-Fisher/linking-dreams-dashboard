import {
	AwardIcon,
	BadgeCheckIcon,
	BellIcon,
	BookOpenCheckIcon,
	CalendarCheckIcon,
	CircleCheckIcon,
	EyeOffIcon,
	GraduationCapIcon,
	type LucideIcon,
	MegaphoneIcon,
	MessageCircleQuestionIcon,
	MessageCircleReplyIcon,
	ReceiptIcon,
	SparklesIcon,
	StarIcon,
	TrophyIcon,
	UserCheckIcon,
	UserPlusIcon,
} from "lucide-react";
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
	/** Type glyph. Rendered monochrome (theme foreground/muted tokens) — the
	 * icon shape, not colour, is what tells types apart, so the list stays calm
	 * in both light and dark instead of a row of tinted blocks. */
	icon: LucideIcon;
}

/**
 * Single source of truth for how each notification type is labelled and
 * iconified across the dashboard. Types are distinguished by glyph + label
 * rather than a per-type hue, so the notification list reads as one calm,
 * theme-consistent surface.
 */
export const NOTIFICATION_TYPE_META: Record<
	NotificationType,
	NotificationTypeMeta
> = {
	announcement: { label: "Announcement", icon: MegaphoneIcon },
	review: { label: "Review", icon: StarIcon },
	enrollment: { label: "Enrollment", icon: GraduationCapIcon },
	course_published: { label: "Course Published", icon: BookOpenCheckIcon },
	course_unpublished: { label: "Course Unpublished", icon: EyeOffIcon },
	course_completed: { label: "Course Completed", icon: TrophyIcon },
	transaction_initiated: { label: "Payment Requested", icon: ReceiptIcon },
	transaction_completed: { label: "Payment Verified", icon: BadgeCheckIcon },
	welcome: { label: "Welcome", icon: SparklesIcon },
	instructor_application: {
		label: "Instructor Application",
		icon: UserPlusIcon,
	},
	instructor_approved: { label: "Instructor Approved", icon: UserCheckIcon },
	certificate_issued: { label: "Certificate Issued", icon: AwardIcon },
	quiz_passed: { label: "Quiz Passed", icon: CircleCheckIcon },
	qa_question: { label: "New Question", icon: MessageCircleQuestionIcon },
	qa_answer: { label: "New Answer", icon: MessageCircleReplyIcon },
	student_checked_in: { label: "Student Checked In", icon: CalendarCheckIcon },
};

/** Ordered list of every notification type, used to build the type filter. */
export const NOTIFICATION_TYPES = Object.keys(
	NOTIFICATION_TYPE_META,
) as NotificationType[];

/** Fallback meta for any unknown / future notification type. */
export const NOTIFICATION_TYPE_FALLBACK: NotificationTypeMeta = {
	label: "Notification",
	icon: BellIcon,
};
