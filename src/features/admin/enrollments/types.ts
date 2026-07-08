export type IEnrollmentTransaction = {
	id: number;
	studentId: string;
	courseId: number;
	amount: string;
	originalAmount?: string | null;
	discountAmount?: string;
	couponId?: number | null;
	status: "pending" | "completed" | "failed" | "refunded";
	image: string | null;
	cloudinaryPublicId: string | null;
	remarks: string | null;
	adminRemarks: string | null;
	reviewedById: string | null;
	reviewedAt: string | null;
	createdAt: string;
	updatedAt: string;
};

export interface IEnrollment {
	id: string;
	status: string;
	pricePaid: string;
	crn?: number;
	student: { id: string; name: string; email: string };
	course?: { title: string };
	studentId?: string;
	courseId?: number;
	enrolledAt: string;
	completedAt: string | null;
	transaction?: IEnrollmentTransaction | null;
}

export interface IPagedResponse<T> {
	data: T[];
	page: number;
	limit: number;
	hasMore: boolean;
}

export interface ITransaction {
	id: number;
	studentId: string;
	courseId: number;
	amount: string;
	status: "pending" | "completed" | "failed" | "refunded";
	image: string | null;
	cloudinaryPublicId: string | null;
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
