import { queryOptions } from "@tanstack/react-query";
import type { Persona } from "#/lib/persona";
import { attendanceKeys } from "./constants";
import {
	getCourseAttendanceSummary,
	getCourseSessions,
	getMyAttendance,
	getSessionRoster,
	getStudentAttendanceSummary,
	type SessionListParams,
} from "./services";

export const getCourseSessionsOptions = (
	courseId: string,
	params?: SessionListParams,
) =>
	queryOptions({
		queryKey: attendanceKeys.listByCourse(courseId, params),
		queryFn: () => getCourseSessions(courseId, params),
	});

export const getSessionRosterOptions = (sessionId: string) =>
	queryOptions({
		queryKey: attendanceKeys.roster(sessionId),
		queryFn: () => getSessionRoster(sessionId),
		enabled: sessionId.length > 0,
	});

export const getMyAttendanceOptions = (courseId: string) =>
	queryOptions({
		queryKey: attendanceKeys.mine(courseId),
		queryFn: () => getMyAttendance(courseId),
		enabled: courseId.length > 0,
	});

export const getCourseAttendanceSummaryOptions = (
	persona: Persona,
	courseId: string,
) =>
	queryOptions({
		queryKey: attendanceKeys.courseSummary(persona, courseId),
		queryFn: () => getCourseAttendanceSummary(persona, courseId),
		enabled: courseId.length > 0,
	});

export const getStudentAttendanceSummaryOptions = (
	persona: Persona,
	studentId: string,
	courseId: string,
) =>
	queryOptions({
		queryKey: attendanceKeys.studentSummary(persona, studentId, courseId),
		queryFn: () => getStudentAttendanceSummary(persona, studentId, courseId),
		enabled: studentId.length > 0 && courseId.length > 0,
	});
