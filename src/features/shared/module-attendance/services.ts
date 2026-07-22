import { axiosInstance } from "#/lib/api-client";
import type {
	IModuleAttendanceRosterEntry,
	IMyModuleAttendance,
	ModuleAttendanceStatus,
} from "./types";

const moduleAttendancePath = (moduleId: string) =>
	`/modules/${moduleId}/attendance`;

export async function getModuleRoster(moduleId: string) {
	const { data } = await axiosInstance.get<IModuleAttendanceRosterEntry[]>(
		moduleAttendancePath(moduleId),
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
	moduleId: string,
	payload: IMarkModuleAttendancePayload,
) {
	const { data } = await axiosInstance.put<IModuleAttendanceRosterEntry[]>(
		moduleAttendancePath(moduleId),
		{ records: [payload] },
	);
	return data;
}
