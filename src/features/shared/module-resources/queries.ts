import { queryOptions } from "@tanstack/react-query";
import type { CursorPaginationParams } from "#/types";
import { moduleResourcesKeys } from "./constants";
import { fetchModuleResources } from "./services";

export const getModuleResourcesOptions = (
	moduleId: string,
	params?: CursorPaginationParams,
) =>
	queryOptions({
		queryKey: moduleResourcesKeys.moduleLists(moduleId, params),
		queryFn: () => fetchModuleResources(moduleId, params),
		enabled: !!moduleId,
	});
