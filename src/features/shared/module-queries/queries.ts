import { queryOptions } from "@tanstack/react-query";
import type { CursorPaginationParams } from "#/types";
import { moduleQueriesKeys } from "./constants";
import { getModuleQueries, getModuleQuery, getMyModuleQuery } from "./services";

export const getModuleQueriesOptions = (
	moduleId: string,
	params?: CursorPaginationParams,
) =>
	queryOptions({
		queryKey: moduleQueriesKeys.moduleLists(moduleId, params),
		queryFn: () => getModuleQueries(moduleId, params),
		enabled: !!moduleId,
	});

export const getMyModuleQueryOptions = (moduleId: string) =>
	queryOptions({
		queryKey: moduleQueriesKeys.mine(moduleId),
		queryFn: () => getMyModuleQuery(moduleId),
		enabled: moduleId.length > 0,
	});

export const getModuleQueryOptions = (id: string) =>
	queryOptions({
		queryKey: moduleQueriesKeys.detail(id),
		queryFn: () => getModuleQuery(id),
		enabled: id.length > 0,
	});
