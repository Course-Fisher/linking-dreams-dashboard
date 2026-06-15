import type { StatusPaginationParams } from "#/types";
import { infiniteQueryOptions } from "@tanstack/react-query";
import { transactionsKeys } from "./constants";
import { fetchAdminTransactions, fetchInstructorTransactions } from "./services";

export const getAdminTransactionsOptions = (params?: StatusPaginationParams) => {
	return infiniteQueryOptions({
		queryKey: transactionsKeys.admin(params as Record<string, unknown>),
		queryFn: ({ pageParam }) =>
			fetchAdminTransactions({ pageParam: pageParam as number, params }),
		initialPageParam: 1,
		getNextPageParam: (lastPage, allPages) =>
			lastPage.hasMore ? allPages.length + 1 : undefined,
	});
};

export const getInstructorTransactionsOptions = (params?: StatusPaginationParams) => {
	return infiniteQueryOptions({
		queryKey: transactionsKeys.instructor(params as Record<string, unknown>),
		queryFn: ({ pageParam }) =>
			fetchInstructorTransactions({ pageParam: pageParam as number, params }),
		initialPageParam: 1,
		getNextPageParam: (lastPage, allPages) =>
			lastPage.hasMore ? allPages.length + 1 : undefined,
	});
};
