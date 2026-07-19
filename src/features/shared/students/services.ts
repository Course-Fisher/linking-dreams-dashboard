import type {
	IPerformanceReport,
	IStudentAssignmentSubmission,
} from "#/features/shared/students/types";
import { axiosInstance } from "#/lib/api-client";

export async function fetchStudentPerformanceReport(
	studentId: string,
	courseId: string,
) {
	const { data } = await axiosInstance.get<IPerformanceReport>(
		`/students/${studentId}/performance-report`,
		{ params: { courseId } },
	);
	return data;
}

export async function fetchStudentAssignmentSubmissions(
	studentId: string,
	courseId: string,
) {
	const { data } = await axiosInstance.get<IStudentAssignmentSubmission[]>(
		`/students/${studentId}/assignment-submissions`,
		{ params: { courseId } },
	);
	return data;
}
