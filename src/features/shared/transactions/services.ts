import { axiosInstance } from "#/lib/api-client";
import type {
	IPagedResponse,
	ITransaction,
	TransactionsListParams,
} from "./types";

export const fetchTransactions = async (params?: TransactionsListParams) => {
	const { data } = await axiosInstance.get<IPagedResponse<ITransaction>>(
		"/admin/transactions",
		{ params },
	);
	return data;
};

export const fetchTransaction = async (id: string) => {
	const { data } = await axiosInstance.get<IPagedResponse<ITransaction>>(
		"/admin/transactions",
		{ params: { id, limit: 1 } },
	);
	return data.data[0] ?? null;
};

export const reviewTransaction = async ({
	id,
	action,
	reason,
	invoiceImage,
	invoiceImagePublicId,
}: {
	id: number;
	action: "approve" | "reject";
	reason?: string;
	invoiceImage?: string;
	invoiceImagePublicId?: string;
}) => {
	const { data } = await axiosInstance.patch(
		`/admin/transactions/${id}/review`,
		{ action, reason, invoiceImage, invoiceImagePublicId },
	);
	return data;
};

export const updateTransaction = async ({
	id,
	...data
}: {
	id: number;
	status?: string;
	adminRemarks?: string;
	billImage?: string;
	billImagePublicId?: string;
	systemImage?: string;
	systemImagePublicId?: string;
	invoiceImage?: string;
	invoiceImagePublicId?: string;
}) => {
	const { data: res } = await axiosInstance.patch(
		`/admin/transactions/${id}`,
		data,
	);
	return res;
};
