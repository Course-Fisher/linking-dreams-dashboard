import { queryOptions } from "@tanstack/react-query";
import { moduleAnnouncementsKeys } from "./constants";
import { fetchModuleAnnouncements } from "./services";

export const getModuleAnnouncementsOptions = (moduleId: string) =>
	queryOptions({
		queryKey: moduleAnnouncementsKeys.moduleLists(moduleId),
		queryFn: () => fetchModuleAnnouncements(moduleId),
		enabled: !!moduleId,
	});
