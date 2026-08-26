import { axiosInstance } from "#/lib/api-client";
import { type Persona, personaPath } from "#/lib/persona";
import type {
	IModuleAttendanceRosterEntry,
	IMyModuleAttendance,
	ModuleAttendanceStatus,
} from "./types";

const staffAttendancePath = (persona: Persona, moduleId: string) =>
	personaPath(persona, `/modules/${moduleId}/attendance`);

const moduleAttendancePath = (moduleId: string) =>
	`/modules/${moduleId}/attendance`;

export async function getModuleRoster(persona: Persona, moduleId: string) {
	const { data } = await axiosInstance.get<IModuleAttendanceRosterEntry[]>(
		staffAttendancePath(persona, moduleId),
	);
	return data;
}

export async function getMyModuleAttendance(moduleId: string) {
	const { data } = await axiosInstance.get<IMyModuleAttendance>(
		`${moduleAttendancePath(moduleId)}/me`,
	);
	return data;
}

export interface IMarkModuleAttendancePayload {
	studentId: string;
	status: ModuleAttendanceStatus;
}

export async function markModuleAttendance(
	persona: Persona,
	moduleId: string,
	records: IMarkModuleAttendancePayload[],
) {
	const { data } = await axiosInstance.put<IModuleAttendanceRosterEntry[]>(
		staffAttendancePath(persona, moduleId),
		{ records },
	);
	return data;
}
