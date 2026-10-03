export type IRefundStatus = "pending" | "approved" | "rejected";

export interface IRefundRequest {
	id: number;
	transactionId: number;
	studentId: string;
	reason: string;
	status: IRefundStatus;
	adminRemarks: string | null;
	proofImage?: string | null;
	reviewedAt: string | null;
	createdAt: string;
	student: { id?: string; name: string; email: string };
	transaction: {
		id: number;
		amount: string;
		courseId: number;
		course?: { title: string };
		courseTitle?: string;
	};
}

export interface IPagedResponse<T> {
	data: T[];
	page: number;
	limit: number;
	hasMore: boolean;
}
