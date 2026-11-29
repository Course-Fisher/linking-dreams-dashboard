import { axiosInstance } from "#/lib/api-client";
import type {
	CursorPaginationParams,
	CursorSearchPaginationParams,
	IPaginatedResponse,
	SearchPaginationParams,
} from "#/types";
import type {
	ICreateCoursePayload,
	ICreateLessonPayload,
	ICreateSectionPayload,
	IUpdateCoursePayload,
	IUpdateLessonPayload,
	IUpdateSectionPayload,
} from "./schema";
import type { ICourse, ILesson, IReview, ISection, IWishlist } from "./types";

export async function fetchCourses(
	params?: SearchPaginationParams & { isPublished?: boolean; page?: number },
) {
	const { data } = await axiosInstance.get<IPaginatedResponse<ICourse>>(
		"/instructor/dashboard/courses",
		{ params: { ...params, limit: params?.limit ?? 10 } },
	);
	return data;
}

export async function fetchCourse(id: string) {
	const { data } = await axiosInstance.get<ICourse>(
		`/instructor/dashboard/courses/${id}`,
	);
	return data;
}

export type CourseSortField = "title" | "price" | "createdAt" | "status";

export interface InstructorCourseListParams extends SearchPaginationParams {
	isPublished?: boolean;
	status?: "draft" | "pending" | "reviewed";
	runStatus?: "upcoming" | "live" | "completed";
	page?: number;
	categoryId?: number;
	sortField?: CourseSortField;
	sortOrder?: "asc" | "desc";
}

export async function fetchInstructorDashboardCourses(
	params?: InstructorCourseListParams,
) {
	const { data } = await axiosInstance.get<IPaginatedResponse<ICourse>>(
		"/instructor/dashboard/courses",
		{ params: { ...params, limit: params?.limit ?? 10 } },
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

const sectionsPath = (courseId: string) =>
	`/instructor/courses/${courseId}/sections`;

export async function fetchSections(
	courseId: string,
	params?: CursorSearchPaginationParams,
) {
	const { data } = await axiosInstance.get<IPaginatedResponse<ISection>>(
		sectionsPath(courseId),
		{ params: { ...params, limit: params?.limit ?? 100 } },
	);
	return data;
}

export async function fetchSection(courseId: string, id: string) {
	const { data } = await axiosInstance.get<ISection>(
		`${sectionsPath(courseId)}/${id}`,
	);
	return data;
}

export async function createSection(
	courseId: string,
	data: ICreateSectionPayload,
) {
	const response = await axiosInstance.post<ISection>(
		sectionsPath(courseId),
		data,
	);
	return response.data;
}

export async function updateSection(
	courseId: string,
	id: string,
	data: IUpdateSectionPayload,
) {
	const response = await axiosInstance.patch<ISection>(
		`${sectionsPath(courseId)}/${id}`,
		data,
	);
	return response.data;
}

export async function deleteSection(courseId: string, id: string) {
	await axiosInstance.delete(`${sectionsPath(courseId)}/${id}`);
}

export async function reorderSections(
	courseId: string,
	orders: { id: number; order: number }[],
) {
	const response = await axiosInstance.patch<{ success: boolean }>(
		`${sectionsPath(courseId)}/reorder`,
		{ orders },
	);
	return response.data;
}

const lessonsPath = (sectionId: string) =>
	`/instructor/sections/${sectionId}/lessons`;

export async function fetchLessons(
	sectionId: string,
	params?: CursorSearchPaginationParams,
) {
	const { data } = await axiosInstance.get<IPaginatedResponse<ILesson>>(
		lessonsPath(sectionId),
		{ params: { ...params, limit: params?.limit ?? 100 } },
	);
	return data;
}

export async function createLesson(
	sectionId: string,
	data: ICreateLessonPayload,
) {
	const response = await axiosInstance.post<ILesson>(
		lessonsPath(sectionId),
		data,
	);
	return response.data;
}

export async function updateLesson(
	sectionId: string,
	id: string,
	data: IUpdateLessonPayload,
) {
	const response = await axiosInstance.patch<ILesson>(
		`${lessonsPath(sectionId)}/${id}`,
		data,
	);
	return response.data;
}

export async function deleteLesson(sectionId: string, id: string) {
	await axiosInstance.delete(`${lessonsPath(sectionId)}/${id}`);
}

export async function reorderLessons(
	sectionId: string,
	orders: { id: number; order: number }[],
) {
	const response = await axiosInstance.patch<{ success: boolean }>(
		`${lessonsPath(sectionId)}/reorder`,
		{ orders },
	);
	return response.data;
}

export const fetchCourseWishlists = async (
	courseId: string,
	params?: CursorPaginationParams,
) => {
	const { data } = await axiosInstance.get<IPaginatedResponse<IWishlist>>(
		`/instructor/courses/${courseId}/wishlists`,
		{ params },
	);
	return data;
};

const reviewsPath = (courseId: string) => `/courses/${courseId}/reviews`;
const staffReviewsPath = (courseId: string) =>
	`/instructor/dashboard/courses/${courseId}/reviews`;

export async function fetchCourseReviews(
	courseId: string,
	params?: {
		cursor?: string;
		limit?: number;
		rating?: number;
		isPublished?: boolean;
	},
) {
	const { data } = await axiosInstance.get<IPaginatedResponse<IReview>>(
		staffReviewsPath(courseId),
		{ params },
	);
	return data;
}

export async function updateReview(
	courseId: string,
	id: string,
	data: { isPublished: boolean },
) {
	const response = await axiosInstance.patch<{ message: string }>(
		`${reviewsPath(courseId)}/${id}`,
		data,
	);
	return response.data;
}

export async function deleteReview(courseId: string, id: string) {
	const res = await axiosInstance.delete<{ message: string }>(
		`${reviewsPath(courseId)}/${id}`,
	);
	return res.data;
}

export { fetchCourseStudents } from "#/features/shared/courses/services";
