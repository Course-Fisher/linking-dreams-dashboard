export interface ITransaction {
	id: number;
	studentId: string;
	courseId: number;
	amount: string;
	status: "pending" | "completed" | "failed" | "refunded";
	remarks: string | null;
	adminRemarks: string | null;
	reviewedById: string | null;
	reviewedAt: string | null;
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

export type ITransactionsResponse = {
	data: ITransaction[];
	nextCursor: string | null;
	hasMore: boolean;
};
