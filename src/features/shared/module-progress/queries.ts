import { queryOptions } from "@tanstack/react-query";
import { moduleProgressKeys } from "./constants";
import { getModuleProgressSummary, getMyModuleProgress } from "./services";

export const getModuleProgressSummaryOptions = (moduleId: string) =>
	queryOptions({
		queryKey: moduleProgressKeys.summary(moduleId),
		queryFn: () => getModuleProgressSummary(moduleId),
		enabled: moduleId.length > 0,
	});

export const getMyModuleProgressOptions = (moduleId: string) =>
	queryOptions({
		queryKey: moduleProgressKeys.mine(moduleId),
		queryFn: () => getMyModuleProgress(moduleId),
		enabled: moduleId.length > 0,
	});
