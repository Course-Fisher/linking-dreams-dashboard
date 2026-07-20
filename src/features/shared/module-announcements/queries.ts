import { queryOptions } from "@tanstack/react-query";
import type { CursorPaginationParams } from "#/types";
import { moduleAnnouncementsKeys } from "./constants";
import { fetchModuleAnnouncements } from "./services";

export const getModuleAnnouncementsOptions = (
	moduleId: string,
	params?: CursorPaginationParams,
) =>
	queryOptions({
		queryKey: moduleAnnouncementsKeys.moduleLists(moduleId, params),
		queryFn: () => fetchModuleAnnouncements(moduleId, params),
		enabled: !!moduleId,
	});
