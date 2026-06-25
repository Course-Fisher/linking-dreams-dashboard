import type { StatusPaginationParams } from "#/types";
import { infiniteQueryOptions } from "@tanstack/react-query";
import { transactionsKeys } from "./constants";
import { fetchInstructorTransactions } from "./services";

export const getInstructorTransactionsOptions = (params?: StatusPaginationParams) =>
	infiniteQueryOptions({
		queryKey: transactionsKeys.lists(params as Record<string, unknown>),
		queryFn: ({ pageParam }) =>
			fetchInstructorTransactions({ pageParam: pageParam as number, params }),
		initialPageParam: 1,
		getNextPageParam: (lastPage, allPages) =>
			lastPage.hasMore ? allPages.length + 1 : undefined,
	});
