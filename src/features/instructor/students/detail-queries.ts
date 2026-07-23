import { queryOptions } from "@tanstack/react-query";
import {
	fetchInstructorStudentActivity,
	fetchInstructorStudentDetail,
} from "./detail-services";

export { getStudentPerformanceReportOptions } from "#/features/shared/students/queries";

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
