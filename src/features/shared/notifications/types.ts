export type NotificationType =
	| "announcement"
	| "review"
	| "enrollment"
	| "course_published"
	| "course_unpublished"
	| "course_rejected"
	| "course_review_reply"
	| "course_review_submitted"
	| "course_price_split"
	| "course_completed"
	| "transaction_initiated"
	| "transaction_completed"
	| "transaction_rejected"
	| "refund_requested"
	| "refund_approved"
	| "refund_rejected"
	| "welcome"
	| "instructor_application"
	| "instructor_approved"
	| "certificate_issued"
	| "quiz_passed"
	| "qa_question"
	| "qa_answer"
	| "student_checked_in"
	| "payout_released"
	| "module_published"
	| "module_assignment"
	| "module_assignment_submitted"
	| "module_note"
	| "module_resource"
	| "module_announcement"
	| "module_query"
	| "offer_responded"
	| "forum_thread"
	| "forum_reply"
	| "forum_reported"
	| "forum_moderated"
	| "class_reminder"
	| "class_cancelled"
	| "class_started"
	| "class_rescheduled"
	| "assignment_graded"
	| "chat_message"
	| "promotion";

export interface INotification {
	id: number;
	userId: string;
	type: NotificationType;
	relatedId: number | null;
	message: string;
	imageUrl?: string | null;
	isRead: boolean;
	createdAt: string;
	broadcastId?: string | null;
	target?: {
		type: string;
		id: number;
		courseId: number | null;
		tab?: string | null;
		itemId?: number | null;
	} | null;
	deepLink?: string | null;
	recipientCount?: number;
	unreadCount?: number;
	user?: {
		id: string;
		name: string;
		email: string;
		image?: string | null;
	} | null;
}

export interface INotificationsPage {
	data: INotification[];
	page: number;
	limit: number;
	hasMore: boolean;
}
