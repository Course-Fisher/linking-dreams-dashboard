import { queryOptions } from "@tanstack/react-query";
import {
	fetchStudentAssignmentSubmissions,
	fetchStudentPerformanceReport,
} from "#/features/shared/students/services";

export const getStudentPerformanceReportOptions = (
	studentId: string,
	courseId: string,
) =>
	queryOptions({
		queryKey: [
			"students",
			"detail",
			studentId,
			"performance-report",
			courseId,
		] as const,
		queryFn: () => fetchStudentPerformanceReport(studentId, courseId),
		enabled: studentId.length > 0 && courseId.length > 0,
	});

export const getStudentAssignmentSubmissionsOptions = (
	studentId: string,
	courseId: string,
) =>
	queryOptions({
		queryKey: [
			"students",
			"detail",
			studentId,
			"assignment-submissions",
			courseId,
		] as const,
		queryFn: () => fetchStudentAssignmentSubmissions(studentId, courseId),
		enabled: studentId.length > 0 && courseId.length > 0,
	});
