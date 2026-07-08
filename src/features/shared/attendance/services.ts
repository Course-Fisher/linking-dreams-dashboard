import type { IPagedResponse } from "#/features/shared/enrollments/types";
import { axiosInstance } from "#/lib/api-client";
import type { ICreateSessionPayload, IUpdateSessionPayload } from "./schema";
import type {
	IAttendanceRosterEntry,
	IClassSession,
	IMyAttendanceEntry,
} from "./types";

export type SessionListParams = {
	page?: number;
	limit?: number;
	sectionId?: number;
};

export async function getCourseSessions(
	courseId: string,
	params?: SessionListParams,
) {
	const { data } = await axiosInstance.get<IPagedResponse<IClassSession>>(
		`/courses/${courseId}/sessions`,
		{ params },
	);
	return data;
}

export async function createSession(
	courseId: string,
	payload: ICreateSessionPayload,
) {
	const { data } = await axiosInstance.post<IClassSession>(
		`/courses/${courseId}/sessions`,
		payload,
	);
	return data;
}

export async function updateSession(
	id: string,
	payload: IUpdateSessionPayload,
) {
	const { data } = await axiosInstance.patch<IClassSession>(
		`/sessions/${id}`,
		payload,
	);
	return data;
}

export async function deleteSession(id: string) {
	const { data } = await axiosInstance.delete<{ message: string }>(
		`/sessions/${id}`,
	);
	return data;
}

export async function getSessionRoster(sessionId: string) {
	const { data } = await axiosInstance.get<IAttendanceRosterEntry[]>(
		`/sessions/${sessionId}/attendance`,
	);
	return data;
}

export async function markAttendance(
	sessionId: string,
	records: { studentId: string; status: string }[],
) {
	const { data } = await axiosInstance.put<IAttendanceRosterEntry[]>(
		`/sessions/${sessionId}/attendance`,
		{ records },
	);
	return data;
}

export async function getMyAttendance(courseId: string) {
	const { data } = await axiosInstance.get<IMyAttendanceEntry[]>(
		`/courses/${courseId}/attendance/me`,
	);
	return data;
}

export interface IAttendanceSummary {
	total: number;
	present: number;
	late: number;
	absent: number;
	percentage: number;
}

export interface ICourseAttendanceSummaryEntry extends IAttendanceSummary {
	studentId: string;
	name: string;
	email: string;
}

export async function getCourseAttendanceSummary(courseId: string) {
	const { data } = await axiosInstance.get<ICourseAttendanceSummaryEntry[]>(
		`/instructor/courses/${courseId}/attendance-summary`,
	);
	return data;
}

export async function getStudentAttendanceSummary(
	studentId: string,
	courseId: string,
) {
	const { data } = await axiosInstance.get<IAttendanceSummary>(
		`/instructor/students/${studentId}/attendance-summary`,
		{ params: { courseId } },
	);
	return data;
}
