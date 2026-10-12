export type ITransactionStatus =
	| "pending"
	| "completed"
	| "failed"
	| "refunded";

export type ITransactionPurchaseType = "full" | "partial";

export interface ITransaction {
	id: number;
	studentId: string;
	courseId: number;
	amount: string;
	originalAmount?: string | null;
	discountAmount?: string | null;
	discountPercent?: string | null;
	couponCode?: string | null;
	status: ITransactionStatus;
	purchaseType?: ITransactionPurchaseType;
	remarks: string | null;
	adminRemarks: string | null;
	reviewedById: string | null;
	reviewedAt: string | null;
	paymentProofUrl: string | null;
	billImage: string | null;
	billImagePublicId: string | null;
	systemImage: string | null;
	systemImagePublicId: string | null;
	invoiceImage: string | null;
	invoiceImagePublicId: string | null;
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

export type TransactionSortBy = "createdAt" | "amount" | "status";

export interface TransactionsListParams {
	id?: number;
	status?: ITransactionStatus;
	courseId?: string;
	categoryId?: string;
	instructorId?: string;
	purchaseType?: ITransactionPurchaseType;
	from?: string;
	to?: string;
	sortBy?: TransactionSortBy;
	sortOrder?: "asc" | "desc";
	page?: number;
	limit?: number;
}
