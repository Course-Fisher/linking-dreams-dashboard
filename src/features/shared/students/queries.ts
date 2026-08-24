import { queryOptions } from "@tanstack/react-query";
import {
	fetchStudentAssignmentSubmissions,
	fetchStudentPerformanceReport,
} from "#/features/shared/students/services";
import type { Persona } from "#/lib/persona";

export const getStudentPerformanceReportOptions = (
	persona: Persona,
	studentId: string,
	courseId: string,
) =>
	queryOptions({
		queryKey: [
			"students",
			persona,
			"detail",
			studentId,
			"performance-report",
			courseId,
		] as const,
		queryFn: () => fetchStudentPerformanceReport(persona, studentId, courseId),
		enabled: studentId.length > 0 && courseId.length > 0,
	});

export const getStudentAssignmentSubmissionsOptions = (
	persona: Persona,
	studentId: string,
	courseId: string,
) =>
	queryOptions({
		queryKey: [
			"students",
			persona,
			"detail",
			studentId,
			"assignment-submissions",
			courseId,
		] as const,
		queryFn: () =>
			fetchStudentAssignmentSubmissions(persona, studentId, courseId),
		enabled: studentId.length > 0 && courseId.length > 0,
	});
