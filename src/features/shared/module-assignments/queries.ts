import { queryOptions } from "@tanstack/react-query";
import type { CursorPaginationParams } from "#/types";
import { moduleAssignmentsKeys } from "./constants";
import { fetchModuleAssignments } from "./services";

export const getModuleAssignmentsOptions = (
	moduleId: string,
	params?: CursorPaginationParams,
) =>
	queryOptions({
		queryKey: moduleAssignmentsKeys.moduleLists(moduleId, params),
		queryFn: () => fetchModuleAssignments(moduleId, params),
		enabled: !!moduleId,
	});
