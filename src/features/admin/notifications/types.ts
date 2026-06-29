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
		| "instructor_approved";
	relatedId: number | null;
	message: string;
	isRead: boolean;
	createdAt: string;
}
