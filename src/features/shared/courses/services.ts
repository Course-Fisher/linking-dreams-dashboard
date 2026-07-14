import { axiosInstance } from "#/lib/api-client";
import type { CursorPaginationParams, IPaginatedResponse } from "#/types";
import type { ICourseStudent } from "./types";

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
