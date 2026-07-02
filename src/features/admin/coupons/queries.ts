import { infiniteQueryOptions } from "@tanstack/react-query";
import { couponsKeys } from "./constants";
import { fetchCoupons } from "./services";

export const getCouponsOptions = (filters?: {
	isActive?: boolean;
	search?: string;
}) =>
	infiniteQueryOptions({
		queryKey: couponsKeys.lists(filters),
		queryFn: ({ pageParam }) => fetchCoupons(filters, pageParam as number),
		initialPageParam: 1,
		getNextPageParam: (lastPage, allPages) =>
			lastPage.hasMore ? allPages.length + 1 : undefined,
	});
