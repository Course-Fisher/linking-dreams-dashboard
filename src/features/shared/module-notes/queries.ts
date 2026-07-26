import { queryOptions } from "@tanstack/react-query";
import { moduleNotesKeys } from "./constants";
import { fetchModuleNotes } from "./services";

export const getModuleNotesOptions = (moduleId: string) =>
	queryOptions({
		queryKey: moduleNotesKeys.moduleLists(moduleId),
		queryFn: () => fetchModuleNotes(moduleId),
		enabled: !!moduleId,
	});
