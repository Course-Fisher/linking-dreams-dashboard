import { axiosInstance } from "#/lib/api-client";
import type {
	CursorSearchPaginationParams,
	IPaginatedResponse,
	SearchPaginationParams,
} from "#/types";
import type { ICreateCoursePayload, IUpdateCoursePayload } from "./schema";
import type { ICourse } from "./types";

export async function fetchCourses(
	params?: SearchPaginationParams & { isPublished?: boolean; page?: number },
) {
	const { data } = await axiosInstance.get<IPaginatedResponse<ICourse>>(
		"/instructor/courses",
		{ params: { ...params, limit: params?.limit ?? 10 } },
	);
	return data;
}

export async function fetchCourse(id: string) {
	const { data } = await axiosInstance.get<ICourse>(`/instructor/courses/${id}`);
	return data;
}

export async function fetchInstructorDashboardCourses(
	params?: CursorSearchPaginationParams & { isPublished?: boolean },
) {
	const { data } = await axiosInstance.get<IPaginatedResponse<ICourse>>(
		"/instructor/dashboard/courses",
		{ params },
	);
	return data;
}

export async function createCourse(payload: ICreateCoursePayload) {
	const { data } = await axiosInstance.post<ICourse>(
		"/instructor/courses",
		payload,
	);
	return data;
}

export async function updateCourse(id: string, payload: IUpdateCoursePayload) {
	const { data } = await axiosInstance.patch<{ id: string; message: string }>(
		`/instructor/courses/${id}`,
		payload,
	);
	return data;
}

export async function deleteCourse(id: string) {
	await axiosInstance.delete(`/instructor/courses/${id}`);
}
