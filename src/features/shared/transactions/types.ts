export type ITransactionStatus =
	| "pending"
	| "completed"
	| "failed"
	| "refunded";

export interface ITransaction {
	id: number;
	studentId: string;
	courseId: number;
	amount: string;
	status: ITransactionStatus;
	remarks: string | null;
	adminRemarks: string | null;
	reviewedById: string | null;
	reviewedAt: string | null;
	paymentProofUrl: string | null;
	contactPhone: string | null;
	createdAt: string;
	updatedAt: string;
	student: {
		name: string;
		email: string;
	};
	course: {
		title: string;
	};
}

export interface IPagedResponse<T> {
	data: T[];
	page: number;
	limit: number;
	hasMore: boolean;
}
