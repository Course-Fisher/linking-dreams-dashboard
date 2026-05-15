import { queryOptions } from "@tanstack/react-query";
import type { ITransaction } from "#/features/common/types";
import type { IPaginatedResponse } from "#/types";
import { axiosInstance } from "@/lib/api-client";

export const transactionsKeys = {
	all: ["transactions"] as const,
	lists: (params?: Record<string, unknown>) =>
		[...transactionsKeys.all, "list", params] as const,
	admin: (params?: Record<string, unknown>) =>
		[...transactionsKeys.all, "admin", params] as const,
	instructor: (params?: Record<string, unknown>) =>
		[...transactionsKeys.all, "instructor", params] as const,
};

export const getAdminTransactionsOptions = (params?: {
	status?: string;
	cursor?: string;
	limit?: number;
}) => {
	return queryOptions({
		queryKey: transactionsKeys.admin(params as Record<string, unknown>),
		queryFn: async () => {
			const { data } = await axiosInstance.get<
				IPaginatedResponse<ITransaction>
			>("/admin/dashboard/transactions", { params });
			return data;
		},
	});
};

export const getInstructorTransactionsOptions = (params?: {
	status?: string;
	cursor?: string;
	limit?: number;
}) => {
	return queryOptions({
		queryKey: transactionsKeys.instructor(params as Record<string, unknown>),
		queryFn: async () => {
			const { data } = await axiosInstance.get<
				IPaginatedResponse<ITransaction>
			>("/instructor/dashboard/transactions", { params });
			return data;
		},
	});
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
