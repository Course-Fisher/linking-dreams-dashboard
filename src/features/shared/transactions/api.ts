import { infiniteQueryOptions } from "@tanstack/react-query";
import type { ITransactionsResponse } from "#/features/shared/transactions/types";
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
	limit?: number;
}) => {
	return infiniteQueryOptions({
		queryKey: transactionsKeys.admin(params as Record<string, unknown>),
		queryFn: async ({ pageParam }) => {
			const { data } = await axiosInstance.get<ITransactionsResponse>(
				"/admin/dashboard/transactions",
				{
					params: { ...params, page: pageParam, limit: params?.limit ?? 10 },
				},
			);
			return data;
		},
		initialPageParam: 1,
		getNextPageParam: (lastPage, allPages) =>
			lastPage.hasMore ? allPages.length + 1 : undefined,
	});
};

export const getInstructorTransactionsOptions = (params?: {
	status?: string;
	limit?: number;
}) => {
	return infiniteQueryOptions({
		queryKey: transactionsKeys.instructor(params as Record<string, unknown>),
		queryFn: async ({ pageParam }) => {
			const { data } = await axiosInstance.get<ITransactionsResponse>(
				"/instructor/dashboard/transactions",
				{
					params: { ...params, page: pageParam, limit: params?.limit ?? 10 },
				},
			);
			return data;
		},
		initialPageParam: 1,
		getNextPageParam: (lastPage, allPages) =>
			lastPage.hasMore ? allPages.length + 1 : undefined,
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
