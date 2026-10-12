export interface IInstructorBalance {
	instructorId: string;
	name: string;
	email: string;
	totalEarned: string;
	totalRefunded: string;
	totalAdjustments: string;
	netEarned: string;
	totalSettled: string;
	balanceDue: string;
	grossSales?: string;
	salesCount?: number;
	platformShare?: string;
}

export interface IPayoutPreview {
	instructorId: string;
	entryCount: number;
	saleCount: number;
	sales: string;
	clawback: string;
	adjustments: string;
	partlyReleased?: string;
	payable: string;
	canRelease: boolean;
}

export interface IFinanceInstructorRef {
	id: string;
	name: string | null;
	email: string | null;
}

export interface IEarningRow {
	transactionId: number | null;
	type: "sale" | "refund";
	studentId: string | null;
	studentName: string | null;
	date: string;
	paidAmount: string;
	splitPercentage: string;
	amount: string;
	originalAmount?: string;
	discountAmount?: string;
	discountPercent?: string;
	couponCode?: string | null;
}

export interface IEarningCourse {
	courseId: number | null;
	title: string;
	startsAt: string | null;
	endsAt: string | null;
	fullFee: string;
	rows: IEarningRow[];
	total: string;
}

export interface IInstructorEarnings {
	instructor: IFinanceInstructorRef;
	from: string | null;
	to: string | null;
	courses: IEarningCourse[];
	grandTotal: string;
}

export interface IBalanceHistoryLine {
	kind: "course" | "adjustment" | "release";
	courseId: number | null;
	settlementId: number | null;
	particular: string;
	startsAt: string | null;
	endsAt: string | null;
	date: string | null;
	invoiceImage: string | null;
	amount: string;
}

export interface IBalanceHistory {
	instructor: IFinanceInstructorRef;
	from: string | null;
	to: string | null;
	lines: IBalanceHistoryLine[];
	totalEarned: string;
	totalReleased: string;
	periodBalance: string;
	balanceDue: string;
}

export interface ISettlement {
	id: number;
	instructorId: string;
	amount: string;
	releasedBy: { name: string } | null;
	createdAt: string;
	saleCount: number;
	sales: string;
	clawback: string;
	invoiceImage: string | null;
}

export type IDaybookEntryType = "sale" | "refund" | "payout" | "adjustment";

export interface IDaybookEntry {
	id: number;
	type: IDaybookEntryType;
	direction: "credit" | "debit";
	occurredAt: string;
	instructorId: string;
	instructorName: string;
	courseTitle: string | null;
	moduleTitle: string | null;
	studentName: string | null;
	grossAmount: string;
	splitPercentage: string;
	amount: string;
	note: string | null;
	settlementId: number | null;
	transactionId: number | null;
	runningBalance: string | null;
	isSettled: boolean;
}

export interface IDaybookSummary {
	entryCount: number;
	grossSales: string;
	earned: string;
	refunds: string;
	payouts: string;
	adjustments: string;
	platformShare: string;
	netMovement: string;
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

export interface ICreateAdjustmentPayload {
	instructorId: string;
	direction: "credit" | "debit";
	amount: number;
	note: string;
}

export interface IFinanceRangeParams extends Record<string, unknown> {
	from?: string;
	to?: string;
	instructorId?: string;
	page?: number;
}

export interface IDaybookParams extends IFinanceRangeParams {
	type?: IDaybookEntryType;
	courseId?: number;
	settlementId?: number;
}

export interface IPagedResponse<T> {
	data: T[];
	page: number;
	limit: number;
	hasMore: boolean;
}
