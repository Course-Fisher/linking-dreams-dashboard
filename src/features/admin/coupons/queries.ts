import { keepPreviousData, queryOptions } from "@tanstack/react-query";
import { couponsKeys } from "./constants";
import { fetchCoupons } from "./services";

export const getCouponsPageOptions = (params?: {
	isActive?: boolean;
	search?: string;
	page?: number;
	from?: string;
	to?: string;
}) =>
	queryOptions({
		queryKey: couponsKeys.lists(params as Record<string, unknown>),
		queryFn: () => fetchCoupons(params, params?.page ?? 1),
		placeholderData: keepPreviousData,
	});
