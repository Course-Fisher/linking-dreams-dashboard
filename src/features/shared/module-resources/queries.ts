import { queryOptions } from "@tanstack/react-query";
import { moduleResourcesKeys } from "./constants";
import { fetchModuleResources } from "./services";

export const getModuleResourcesOptions = (moduleId: string) =>
	queryOptions({
		queryKey: moduleResourcesKeys.moduleLists(moduleId),
		queryFn: () => fetchModuleResources(moduleId),
		enabled: !!moduleId,
	});
