import {
	AwardIcon,
	BadgeCheckIcon,
	BanIcon,
	BellIcon,
	BookOpenCheckIcon,
	CalendarCheckIcon,
	CircleCheckIcon,
	ClipboardCheckIcon,
	EyeOffIcon,
	GraduationCapIcon,
	HandCoinsIcon,
	type LucideIcon,
	MegaphoneIcon,
	MessageCircleQuestionIcon,
	MessageCircleReplyIcon,
	ReceiptIcon,
	SparklesIcon,
	StarIcon,
	TrophyIcon,
	Undo2Icon,
	UserCheckIcon,
	UserPlusIcon,
	VideoIcon,
} from "lucide-react";
import type { NotificationType } from "./types";

export const notificationsKeys = {
	all: ["notifications"] as const,
	lists: () => [...notificationsKeys.all, "list"] as const,
	list: (params?: Record<string, unknown>) =>
		[...notificationsKeys.lists(), params] as const,
	unreadCount: () => [...notificationsKeys.all, "unread"] as const,
	detail: (id: string) => [...notificationsKeys.all, "detail", id] as const,
	filters: () => [...notificationsKeys.all, "filters"] as const,
};

export interface NotificationTypeMeta {
	label: string;
	icon: LucideIcon;
}

export const NOTIFICATION_TYPE_META: Record<
	NotificationType,
	NotificationTypeMeta
> = {
	announcement: { label: "Announcement", icon: MegaphoneIcon },
	review: { label: "Review", icon: StarIcon },
	enrollment: { label: "Enrollment", icon: GraduationCapIcon },
	course_published: { label: "Course Published", icon: BookOpenCheckIcon },
	course_unpublished: { label: "Course Unpublished", icon: EyeOffIcon },
	course_rejected: { label: "Course Rejected", icon: BanIcon },
	course_review_reply: { label: "Review Reply", icon: MessageCircleReplyIcon },
	course_completed: { label: "Course Completed", icon: TrophyIcon },
	transaction_initiated: { label: "Payment Requested", icon: ReceiptIcon },
	transaction_completed: { label: "Payment Verified", icon: BadgeCheckIcon },
	refund_requested: { label: "Refund Requested", icon: Undo2Icon },
	refund_approved: { label: "Refund Approved", icon: BadgeCheckIcon },
	refund_rejected: { label: "Refund Rejected", icon: BanIcon },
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
	payout_released: { label: "Payout Released", icon: HandCoinsIcon },
	module_published: { label: "Live Class Published", icon: VideoIcon },
	module_assignment_submitted: {
		label: "Assignment Submitted",
		icon: ClipboardCheckIcon,
	},
	module_query: {
		label: "Live Class Question",
		icon: MessageCircleQuestionIcon,
	},
};

export const NOTIFICATION_TYPES = Object.keys(
	NOTIFICATION_TYPE_META,
) as NotificationType[];

export const NOTIFICATION_TYPE_FALLBACK: NotificationTypeMeta = {
	label: "Notification",
	icon: BellIcon,
};
