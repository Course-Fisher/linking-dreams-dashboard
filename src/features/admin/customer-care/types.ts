import type { CUSTOMER_CARE_CHANNELS } from "./constants";

export type CustomerCareChannel =
	(typeof CUSTOMER_CARE_CHANNELS)[number]["value"];

export interface ICustomerCareContact {
	id: number;
	label: string;
	channel: CustomerCareChannel;
	value: string;
	description: string | null;
	availableHours: string | null;
	order: number;
	isActive: boolean;
	createdAt: string;
	updatedAt: string;
}

export interface ICreateCustomerCareContactPayload {
	label: string;
	channel: CustomerCareChannel;
	value: string;
	description?: string;
	availableHours?: string;
	order?: number;
	isActive?: boolean;
}

export type IUpdateCustomerCareContactPayload =
	Partial<ICreateCustomerCareContactPayload>;
