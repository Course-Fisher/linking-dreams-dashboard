export interface INotification {
	id: number;
	userId: string;
	type:
		| "announcement"
		| "review"
		| "enrollment"
		| "course_published"
		| "course_unpublished"
		| "course_completed"
		| "transaction_initiated"
		| "transaction_completed"
		| "welcome"
		| "instructor_application"
		| "instructor_approved"
		| "certificate_issued"
		| "quiz_passed"
		| "qa_question"
		| "qa_answer";
	relatedId: number | null;
	message: string;
	isRead: boolean;
	createdAt: string;
}
