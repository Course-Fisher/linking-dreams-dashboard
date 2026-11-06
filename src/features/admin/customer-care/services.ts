import { axiosInstance } from "#/lib/api-client";
import type {
	CustomerCareChannel,
	ICreateCustomerCareContactPayload,
	ICustomerCareContact,
	IUpdateCustomerCareContactPayload,
} from "./types";

export interface CustomerCareListParams extends Record<string, unknown> {
	channel?: CustomerCareChannel;
	isActive?: boolean;
}

export const fetchCustomerCareContacts = async (
	params?: CustomerCareListParams,
) => {
	const { data } = await axiosInstance.get<ICustomerCareContact[]>(
		"/admin/customer-care",
		{ params },
	);
	return data;
};

export const createCustomerCareContact = async (
	payload: ICreateCustomerCareContactPayload,
) => {
	const { data } = await axiosInstance.post<ICustomerCareContact>(
		"/admin/customer-care",
		payload,
	);
	return data;
};

export const updateCustomerCareContact = async (
	id: number,
	payload: IUpdateCustomerCareContactPayload,
) => {
	const { data } = await axiosInstance.patch<ICustomerCareContact>(
		`/admin/customer-care/${id}`,
		payload,
	);
	return data;
};

export const deleteCustomerCareContact = async (id: number) => {
	await axiosInstance.delete(`/admin/customer-care/${id}`);
};

export const reorderCustomerCareContacts = async (
	orders: { id: number; order: number }[],
) => {
	await axiosInstance.patch("/admin/customer-care/reorder", { orders });
};
