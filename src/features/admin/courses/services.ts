import type {
	CursorSearchPaginationParams,
	IPaginatedResponse,
	SearchPaginationParams,
} from "#/types";
import { axiosInstance } from "#/lib/api-client";
import type { ICreateCoursePayload, IUpdateCoursePayload } from "./schema";
import type { ICourse } from "./types";

export async function fetchCourses(
	params?: SearchPaginationParams & { isPublished?: boolean; page?: number },
) {
	const { data } = await axiosInstance.get<IPaginatedResponse<ICourse>>(
		"/admin/courses",
		{ params: { ...params, limit: params?.limit ?? 10 } },
	);
	return data;
}

export async function fetchCourse(id: string) {
	const { data } = await axiosInstance.get<ICourse>(`/admin/courses/${id}`);
	return data;
}

export async function fetchAdminDashboardCourses(
	params?: CursorSearchPaginationParams & { isPublished?: boolean },
) {
	const { data } = await axiosInstance.get<IPaginatedResponse<ICourse>>(
		"/admin/dashboard/courses",
		{ params },
	);
	return data;
}

export async function createCourse(payload: ICreateCoursePayload) {
	const { data } = await axiosInstance.post<ICourse>("/admin/courses", payload);
	return data;
}

export async function updateCourse(id: string, payload: IUpdateCoursePayload) {
	const { data } = await axiosInstance.patch<{ id: string; message: string }>(
		`/admin/courses/${id}`,
		payload,
	);
	return data;
}

export async function deleteCourse(id: string) {
	await axiosInstance.delete(`/admin/courses/${id}`);
}
