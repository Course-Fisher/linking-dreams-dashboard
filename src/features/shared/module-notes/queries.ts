import { queryOptions } from "@tanstack/react-query";
import type { CursorPaginationParams } from "#/types";
import { moduleNotesKeys } from "./constants";
import { fetchModuleNotes } from "./services";

export const getModuleNotesOptions = (
	moduleId: string,
	params?: CursorPaginationParams,
) =>
	queryOptions({
		queryKey: moduleNotesKeys.moduleLists(moduleId, params),
		queryFn: () => fetchModuleNotes(moduleId, params),
		enabled: !!moduleId,
	});
