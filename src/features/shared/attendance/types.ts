export type AttendanceStatus = "present" | "absent" | "late";

export interface IClassSession {
	id: number;
	courseId: number;
	sectionId?: number | null;
	scope?: "course" | "section";
	title: string;
	scheduledAt: string;
	durationMinutes: number | null;
	meetingUrl: string | null;
	createdAt: string;
	updatedAt: string;
}

export interface IAttendanceRosterEntry {
	studentId: string;
	name: string;
	email: string;
	status: AttendanceStatus;
	markedAt: string | null;
}

export interface IMyAttendanceEntry {
	sessionId: number;
	title: string;
	scheduledAt: string;
	status: AttendanceStatus | null;
}
