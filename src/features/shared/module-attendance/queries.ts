import { queryOptions } from "@tanstack/react-query";
import type { Persona } from "#/lib/persona";
import { moduleAttendanceKeys } from "./constants";
import { getModuleRoster, getMyModuleAttendance } from "./services";

export const getModuleRosterOptions = (persona: Persona, moduleId: string) =>
	queryOptions({
		queryKey: moduleAttendanceKeys.roster(persona, moduleId),
		queryFn: () => getModuleRoster(persona, moduleId),
		enabled: moduleId.length > 0,
	});

export const getMyModuleAttendanceOptions = (moduleId: string) =>
	queryOptions({
		queryKey: moduleAttendanceKeys.mine(moduleId),
		queryFn: () => getMyModuleAttendance(moduleId),
		enabled: moduleId.length > 0,
	});
