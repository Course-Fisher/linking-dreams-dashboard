export interface ICoupon {
	id: number;
	code: string;
	type: "percentage" | "fixed";
	value: string;
	maxRedemptions: number | null;
	perUserLimit: number;
	minAmount: string | null;
	validFrom: string | null;
	validUntil: string | null;
	isActive: boolean;
	createdAt: string;
	updatedAt: string;
	courses: { courseId: number }[];
}

export interface IPagedResponse<T> {
	data: T[];
	page: number;
	limit: number;
	hasMore: boolean;
}

export interface ICreateCouponPayload {
	code: string;
	type: "percentage" | "fixed";
	value: number;
	maxRedemptions?: number;
	perUserLimit?: number;
	minAmount?: number;
	validFrom?: string;
	validUntil?: string;
	isActive?: boolean;
	courseIds?: number[];
}

export type IUpdateCouponPayload = Partial<
	Omit<
		ICreateCouponPayload,
		"maxRedemptions" | "minAmount" | "validFrom" | "validUntil"
	>
> & {
	maxRedemptions?: number | null;
	minAmount?: number | null;
	validFrom?: string | null;
	validUntil?: string | null;
};
