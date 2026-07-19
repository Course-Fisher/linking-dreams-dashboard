import { infiniteQueryOptions } from "@tanstack/react-query";
import { transactionsKeys } from "./constants";
import { fetchTransactions } from "./services";
import type { ITransactionStatus } from "./types";

export const getTransactionsOptions = (filters?: {
	status?: ITransactionStatus;
}) =>
	infiniteQueryOptions({
		queryKey: transactionsKeys.lists(filters),
		queryFn: ({ pageParam }) => fetchTransactions(filters, pageParam as number),
		initialPageParam: 1,
		getNextPageParam: (lastPage, allPages) =>
			lastPage.hasMore ? allPages.length + 1 : undefined,
	});
