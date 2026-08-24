import { queryOptions } from "@tanstack/react-query";
import type { Persona } from "#/lib/persona";
import { moduleQueriesKeys } from "./constants";
import { getModuleQueries, getModuleQuery, getMyModuleQuery } from "./services";

export const getModuleQueriesOptions = (persona: Persona, moduleId: string) =>
	queryOptions({
		queryKey: moduleQueriesKeys.moduleLists(persona, moduleId),
		queryFn: () => getModuleQueries(persona, moduleId),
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
