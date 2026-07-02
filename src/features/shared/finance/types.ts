export interface IInstructorBalance {
	instructorId: string;
	name: string;
	email: string;
	splitPercentage: string | null;
	totalEarned: string;
	totalSettled: string;
	balanceDue: string;
}

export interface ISettlement {
	id: number;
	instructorId: string;
	amount: string;
	releasedBy: { name: string } | null;
	createdAt: string;
	enrollmentCount: number;
}

export interface IPagedResponse<T> {
	data: T[];
	page: number;
	limit: number;
	hasMore: boolean;
}
