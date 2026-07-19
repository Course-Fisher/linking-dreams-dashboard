import { axiosInstance } from "#/lib/api-client";
import type { IPagedResponse, ITransaction, ITransactionStatus } from "./types";

export const fetchTransactions = async (
	filters: { status?: ITransactionStatus } | undefined,
	pageParam: number,
) => {
	const { data } = await axiosInstance.get<IPagedResponse<ITransaction>>(
		"/transactions",
		{ params: { ...filters, page: pageParam, limit: 10 } },
	);
	return data;
};

export const reviewTransaction = async ({
	id,
	action,
	reason,
}: {
	id: number;
	action: "approve" | "reject";
	reason?: string;
}) => {
	const { data } = await axiosInstance.patch(`/transactions/${id}/review`, {
		action,
		reason,
	});
	return data;
};
