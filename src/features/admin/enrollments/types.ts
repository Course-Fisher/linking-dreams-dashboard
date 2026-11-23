import type {
	IMatrixCellBase,
	IMatrixCellModule,
} from "#/features/shared/course-modules/types";

export type IEnrollmentTransaction = {
	id: number;
	studentId: string;
	courseId: number;
	amount: string;
	originalAmount?: string | null;
	discountAmount?: string;
	couponId?: number | null;
	status: "pending" | "completed" | "failed" | "refunded";
	remarks: string | null;
	adminRemarks: string | null;
	reviewedById: string | null;
	reviewedAt: string | null;
	createdAt: string;
	updatedAt: string;
};

export type EnrollmentAccessType = "free" | "partial" | "full";

export interface IEnrollmentStudent {
	id: string;
	name: string;
	email: string;
	phoneNumber?: string | null;
	whatsappNumber?: string | null;
	dateOfBirth?: string | null;
	address?: string | null;
	currentAddress?: string | null;
	homeAddress?: string | null;
	occupation?: string | null;
	academic?: string | null;
}

export interface IEnrollment {
	id: string;
	status: string;
	accessType: EnrollmentAccessType;
	pricePaid: string;
	totalPaid: string;
	attendance: { present: number; total: number };
	modulesCompleted: { completed: number; total: number };
	modules: IMatrixCellModule[];
	cells: IMatrixCellBase[];
	crn?: number;
	isFreeTrial?: boolean;
	student: IEnrollmentStudent;
	course?: { title: string };
	studentId?: string;
	courseId?: number;
	enrolledAt: string;
	completedAt: string | null;
	transaction?: IEnrollmentTransaction | null;
}

export interface IEnrollmentTimelineModule {
	id: number;
	title: string;
	date: string | null;
	attendance: "present" | "late" | "absent" | null;
	markedAt: string | null;
	isCompleted: boolean;
	completedAt: string | null;
}

export interface IEnrollmentTimeline {
	modules: IEnrollmentTimelineModule[];
}

export interface IPagedResponse<T> {
	data: T[];
	page: number;
	limit: number;
	hasMore: boolean;
}

export type EnrollmentSortBy =
	| "enrolledAt"
	| "completedAt"
	| "pricePaid"
	| "status"
	| "crn";

export interface EnrollmentsListParams {
	id?: string;
	status?: string;
	courseId?: string;
	categoryId?: string;
	instructorId?: string;
	trial?: "only" | "exclude";
	sortBy?: EnrollmentSortBy;
	sortOrder?: "asc" | "desc";
	page?: number;
	limit?: number;
}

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
