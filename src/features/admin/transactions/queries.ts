import type { StatusPaginationParams } from "#/types";
import { infiniteQueryOptions } from "@tanstack/react-query";
import { transactionsKeys } from "./constants";
import { fetchAdminTransactions } from "./services";

export const getAdminTransactionsOptions = (params?: StatusPaginationParams) =>
	infiniteQueryOptions({
		queryKey: transactionsKeys.lists(params as Record<string, unknown>),
		queryFn: ({ pageParam }) =>
			fetchAdminTransactions({ pageParam: pageParam as number, params }),
		initialPageParam: 1,
		getNextPageParam: (lastPage, allPages) =>
			lastPage.hasMore ? allPages.length + 1 : undefined,
	});
