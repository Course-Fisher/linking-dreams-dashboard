import type {
	CursorSearchPaginationParams,
	IPaginatedResponse,
	SearchPaginationParams,
} from "#/types";
import { axiosInstance } from "@/lib/api-client";
import type { ICreateCoursePayload, IUpdateCoursePayload } from "./schema";
import type { ICourse } from "./types";

const coursesPath = (isAdmin: boolean) =>
	isAdmin ? "/admin/courses" : "/instructor/courses";

export async function fetchCourses(
	isAdmin: boolean,
	params?: SearchPaginationParams & { isPublished?: boolean; page?: number },
) {
	const { data } = await axiosInstance.get<IPaginatedResponse<ICourse>>(
		coursesPath(isAdmin),
		{ params: { ...params, limit: params?.limit ?? 10 } },
	);
	return data;
}

export async function fetchCourse(isAdmin: boolean, id: string) {
	const { data } = await axiosInstance.get<ICourse>(
		`${coursesPath(isAdmin)}/${id}`,
	);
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

export async function fetchInstructorDashboardCourses(
	params?: CursorSearchPaginationParams & { isPublished?: boolean },
) {
	const { data } = await axiosInstance.get<IPaginatedResponse<ICourse>>(
		"/instructor/dashboard/courses",
		{ params },
	);
	return data;
}

export async function createCourse(
	isAdmin: boolean,
	data: ICreateCoursePayload,
) {
	const response = await axiosInstance.post<ICourse>(
		coursesPath(isAdmin),
		data,
	);
	return response.data;
}

export async function updateCourse(
	isAdmin: boolean,
	id: string,
	data: IUpdateCoursePayload,
) {
	const response = await axiosInstance.patch<{ id: string; message: string }>(
		`${coursesPath(isAdmin)}/${id}`,
		data,
	);
	return response.data;
}

export async function deleteCourse(isAdmin: boolean, id: string) {
	await axiosInstance.delete(`${coursesPath(isAdmin)}/${id}`);
}
