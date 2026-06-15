import type { StatusPaginationParams } from "#/types";
import { axiosInstance } from "@/lib/api-client";
import type { ITransactionsResponse } from "./types";

export const fetchAdminTransactions = async ({
	pageParam,
	params,
}: {
	pageParam: number;
	params?: StatusPaginationParams;
}) => {
	const { data } = await axiosInstance.get<ITransactionsResponse>(
		"/admin/dashboard/transactions",
		{
			params: { ...params, page: pageParam, limit: params?.limit ?? 10 },
		},
	);
	return data;
};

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

export const verifyTransaction = async ({
	id,
	status,
	adminRemarks,
	role,
}: {
	id: number;
	status: "completed" | "failed";
	adminRemarks?: string;
	role: "admin" | "instructor";
}) => {
	const endpoint =
		role === "admin"
			? `/admin/transactions/${id}/verify`
			: `/instructor/transactions/${id}/verify`;
	const { data } = await axiosInstance.patch(endpoint, {
		status,
		adminRemarks,
	});
	return data;
};
