import { queryOptions } from "@tanstack/react-query";
import type { Persona } from "#/lib/persona";
import { moduleProgressKeys } from "./constants";
import { getModuleProgressSummary, getMyModuleProgress } from "./services";

export const getModuleProgressSummaryOptions = (
	persona: Persona,
	moduleId: string,
) =>
	queryOptions({
		queryKey: moduleProgressKeys.summary(persona, moduleId),
		queryFn: () => getModuleProgressSummary(persona, moduleId),
		enabled: moduleId.length > 0,
	});

export const getMyModuleProgressOptions = (moduleId: string) =>
	queryOptions({
		queryKey: moduleProgressKeys.mine(moduleId),
		queryFn: () => getMyModuleProgress(moduleId),
		enabled: moduleId.length > 0,
	});
