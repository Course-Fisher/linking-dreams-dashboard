export type NotificationType =
	| "announcement"
	| "review"
	| "enrollment"
	| "course_published"
	| "course_unpublished"
	| "course_rejected"
	| "course_review_reply"
	| "course_completed"
	| "transaction_initiated"
	| "transaction_completed"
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
	| "module_assignment_submitted"
	| "module_query";

export interface INotification {
	id: number;
	userId: string;
	type: NotificationType;
	relatedId: number | null;
	message: string;
	imageUrl?: string | null;
	isRead: boolean;
	createdAt: string;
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
