import { queryOptions } from "@tanstack/react-query";
import { attendanceKeys } from "./constants";
import {
	getCourseSessions,
	getMyAttendance,
	getSessionRoster,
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
