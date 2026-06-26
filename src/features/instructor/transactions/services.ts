import type { StatusPaginationParams } from "#/types";
import { axiosInstance } from "#/lib/api-client";
import type { ITransactionsResponse } from "./types";

export const fetchInstructorTransactions = async ({
	pageParam,
	params,
}: {
	pageParam: number;
	params?: StatusPaginationParams;
}) => {
	const { data } = await axiosInstance.get<ITransactionsResponse>(
		"/instructor/dashboard/transactions",
		{
			params: { ...params, page: pageParam, limit: params?.limit ?? 10 },
		},
	);
	return data;
};

export const verifyInstructorTransaction = async ({
	id,
	status,
	adminRemarks,
}: {
	id: number;
	status: "completed" | "failed";
	adminRemarks?: string;
}) => {
	const { data } = await axiosInstance.patch(
		`/instructor/transactions/${id}/verify`,
		{ status, adminRemarks },
	);
	return data;
};
