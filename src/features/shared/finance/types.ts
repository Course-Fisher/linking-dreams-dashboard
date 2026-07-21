export interface IInstructorBalance {
	instructorId: string;
	name: string;
	email: string;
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

export type IDaybookEntryType = "sale" | "refund" | "payout";

export interface IDaybookEntry {
	id: string;
	type: IDaybookEntryType;
	occurredAt: string;
	instructorId: string;
	instructorName: string;
	courseTitle: string | null;
	studentName: string | null;
	grossAmount: string;
	instructorAmount: string;
	direction: "credit" | "debit";
}

export interface ILedgerAccount {
	instructorId: string;
	name: string;
	email: string;
	openingBalance: string;
	credits: string;
	debits: string;
	closingBalance: string;
}

export interface IFinanceRangeParams extends Record<string, unknown> {
	from?: string;
	to?: string;
	instructorId?: string;
	page?: number;
}

export interface IDaybookParams extends IFinanceRangeParams {
	type?: IDaybookEntryType;
}

export interface IPagedResponse<T> {
	data: T[];
	page: number;
	limit: number;
	hasMore: boolean;
}
