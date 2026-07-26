import { keepPreviousData, queryOptions } from "@tanstack/react-query";
import { activityKeys } from "./constants";
import { fetchActivity, fetchActivityFilters } from "./services";
import type { IActivityParams } from "./types";

export const getActivityOptions = (params?: IActivityParams) =>
	queryOptions({
		queryKey: activityKeys.lists(params),
		queryFn: () => fetchActivity(params),
		staleTime: 30 * 1000,
		placeholderData: keepPreviousData,
	});

export const getActivityFiltersOptions = () =>
	queryOptions({
		queryKey: activityKeys.filters(),
		queryFn: fetchActivityFilters,
		staleTime: 5 * 60 * 1000,
	});
