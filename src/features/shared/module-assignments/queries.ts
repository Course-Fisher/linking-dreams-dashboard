import { queryOptions } from "@tanstack/react-query";
import { moduleAssignmentsKeys } from "./constants";
import { fetchModuleAssignments } from "./services";

export const getModuleAssignmentsOptions = (moduleId: string) =>
	queryOptions({
		queryKey: moduleAssignmentsKeys.moduleLists(moduleId),
		queryFn: () => fetchModuleAssignments(moduleId),
		enabled: !!moduleId,
	});
