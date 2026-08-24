import type {
	IPerformanceReport,
	IStudentAssignmentSubmission,
} from "#/features/shared/students/types";
import { axiosInstance } from "#/lib/api-client";
import { type Persona, personaPath } from "#/lib/persona";

export async function fetchStudentPerformanceReport(
	persona: Persona,
	studentId: string,
	courseId: string,
) {
	const { data } = await axiosInstance.get<IPerformanceReport>(
		personaPath(persona, `/students/${studentId}/performance-report`),
		{ params: { courseId } },
	);
	return data;
}

export async function fetchStudentAssignmentSubmissions(
	persona: Persona,
	studentId: string,
	courseId: string,
) {
	const { data } = await axiosInstance.get<IStudentAssignmentSubmission[]>(
		personaPath(persona, `/students/${studentId}/assignment-submissions`),
		{ params: { courseId } },
	);
	return data;
}
