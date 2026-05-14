export interface INotification {
	id: number;
	userId: string;
	type:
		| "announcement"
		| "review"
		| "enrollment"
		| "course_published"
		| "transaction_initiated"
		| "transaction_completed";
	relatedId: number | null;
	message: string;
	isRead: boolean;
	createdAt: string;
}
