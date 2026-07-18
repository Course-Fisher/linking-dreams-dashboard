import { axiosInstance } from "#/lib/api-client";
import type { ICourseStudent, ICourseStudentsResponse } from "./types";

export interface CourseStudentsParams extends Record<string, unknown> {
	/**
	 * Narrow the roster to the students who can access this section. Enrollment
	 * can be partial (a student may hold only some of a course's sections), so
	 * the backend resolves full and partial enrollments against this section
	 * rather than the frontend trying to infer access it cannot see.
	 */
	sectionId?: string;
	search?: string;
	page?: number;
	limit?: number;
}

/**
 * The single students API: everyone enrolled in a course, optionally narrowed
 * to one section via `?sectionId=`.
 *
 * One endpoint backs every "which students?" surface — the section Students
 * roster tab and the resource/announcement "Specific students" pickers, in both
 * the admin and instructor dashboards — so scope is a parameter, never a
 * different URL.
 */
export async function fetchCourseStudents(
	courseId: string,
	params?: CourseStudentsParams,
): Promise<ICourseStudentsResponse> {
	const { data } = await axiosInstance.get<ICourseStudentsResponse>(
		`/courses/${courseId}/students`,
		{ params: { page: 1, limit: 10, ...params } },
	);
	return data;
}

export type { ICourseStudent };
