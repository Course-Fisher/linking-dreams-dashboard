import { queryOptions } from "@tanstack/react-query";
import {
	fetchInstructorStudentActivity,
	fetchInstructorStudentDetail,
	fetchStudentPerformanceReport,
} from "./detail-services";

export const getInstructorStudentDetailOptions = (id: string) =>
	queryOptions({
		queryKey: ["instructor", "students", "detail", id] as const,
		queryFn: () => fetchInstructorStudentDetail(id),
	});

export const getInstructorStudentActivityOptions = (
	id: string,
	params?: { limit?: number },
) =>
	queryOptions({
		queryKey: [
			"instructor",
			"students",
			"detail",
			id,
			"activity",
			params,
		] as const,
		queryFn: () => fetchInstructorStudentActivity(id, params),
	});

export const getStudentPerformanceReportOptions = (
	studentId: string,
	courseId: string,
) =>
	queryOptions({
		queryKey: [
			"instructor",
			"students",
			"detail",
			studentId,
			"performance-report",
			courseId,
		] as const,
		queryFn: () => fetchStudentPerformanceReport(studentId, courseId),
		enabled: studentId.length > 0 && courseId.length > 0,
	});
