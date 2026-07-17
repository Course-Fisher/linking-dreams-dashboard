import { axiosInstance } from "#/lib/api-client";
import type { CursorPaginationParams, IPaginatedResponse } from "#/types";
import type { ICourseStudent } from "./types";

/**
 * The enrolled students of a course, used to populate the multi-student picker
 * in the shared resource/announcement forms. Shared by both role slices.
 */
export async function fetchCourseStudents(
	courseId: string,
	params?: CursorPaginationParams,
) {
	const { data } = await axiosInstance.get<IPaginatedResponse<ICourseStudent>>(
		`/courses/${courseId}/students`,
		{ params: { limit: 100, ...params } },
	);
	return data;
}
