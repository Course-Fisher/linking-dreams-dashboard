import type { ITransaction } from "#/features/shared/transactions/types";

export type IEnrollmentTransaction = Omit<ITransaction, "student" | "course">;

export interface IEnrollment {
	id: string;
	status: string;
	pricePaid: string;
	crn?: number;
	student: {
		id: string;
		name: string;
		email: string;
	};
	course?: {
		title: string;
	};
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
