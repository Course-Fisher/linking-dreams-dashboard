import { queryOptions } from "@tanstack/react-query";
import { moduleAttendanceKeys } from "./constants";
import { getModuleRoster, getMyModuleAttendance } from "./services";

export const getModuleRosterOptions = (moduleId: string) =>
	queryOptions({
		queryKey: moduleAttendanceKeys.roster(moduleId),
		queryFn: () => getModuleRoster(moduleId),
		enabled: moduleId.length > 0,
	});

export const getMyModuleAttendanceOptions = (moduleId: string) =>
	queryOptions({
		queryKey: moduleAttendanceKeys.mine(moduleId),
		queryFn: () => getMyModuleAttendance(moduleId),
		enabled: moduleId.length > 0,
	});
