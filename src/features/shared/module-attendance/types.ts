export type ModuleAttendanceStatus = "present" | "absent" | "late";

export interface IModuleAttendanceRosterEntry {
	studentId: string;
	name: string;
	email: string;
	status: ModuleAttendanceStatus | null;
	markedAt: string | null;
}

export interface IMyModuleAttendance {
	moduleId: number;
	status: ModuleAttendanceStatus | null;
	markedAt: string | null;
}
