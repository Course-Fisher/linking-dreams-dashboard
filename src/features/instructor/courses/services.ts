import { axiosInstance } from "#/lib/api-client";
import type {
	CursorPaginationParams,
	CursorSearchPaginationParams,
	IPaginatedResponse,
	SearchPaginationParams,
} from "#/types";
import type {
	ICreateAnnouncementPayload,
	ICreateCoursePayload,
	ICreateLessonPayload,
	ICreateResourcePayload,
	ICreateSectionPayload,
	IUpdateAnnouncementPayload,
	IUpdateCoursePayload,
	IUpdateLessonPayload,
	IUpdateResourcePayload,
	IUpdateSectionPayload,
} from "./schema";
import type {
	IAnnouncement,
	ICourse,
	ILesson,
	IResource,
	IReview,
	ISection,
	IWishlist,
} from "./types";

export async function fetchCourses(
	params?: SearchPaginationParams & { isPublished?: boolean; page?: number },
) {
	const { data } = await axiosInstance.get<IPaginatedResponse<ICourse>>(
		"/courses",
		{ params: { ...params, limit: params?.limit ?? 10 } },
	);
	return data;
}

export async function fetchCourse(id: string) {
	const { data } = await axiosInstance.get<ICourse>(`/courses/${id}`);
	return data;
}

export type CourseSortField = "title" | "price" | "createdAt" | "status";

export interface InstructorCourseListParams extends SearchPaginationParams {
	isPublished?: boolean;
	status?: "draft" | "pending" | "reviewed";
	page?: number;
	categoryId?: number;
	sortField?: CourseSortField;
	sortOrder?: "asc" | "desc";
}

export async function fetchInstructorDashboardCourses(
	params?: InstructorCourseListParams,
) {
	const { data } = await axiosInstance.get<IPaginatedResponse<ICourse>>(
		"/dashboard/courses",
		{ params: { ...params, limit: params?.limit ?? 10 } },
	);
	return data;
}

export async function createCourse(payload: ICreateCoursePayload) {
	const { data } = await axiosInstance.post<ICourse>("/courses", payload);
	return data;
}

export async function updateCourse(id: string, payload: IUpdateCoursePayload) {
	const { data } = await axiosInstance.patch<{ id: string; message: string }>(
		`/courses/${id}`,
		payload,
	);
	return data;
}

export async function deleteCourse(id: string) {
	await axiosInstance.delete(`/courses/${id}`);
}

const sectionsPath = (courseId: string) => `/courses/${courseId}/sections`;

export async function fetchSections(
	courseId: string,
	params?: CursorSearchPaginationParams,
) {
	const { data } = await axiosInstance.get<IPaginatedResponse<ISection>>(
		sectionsPath(courseId),
		{ params },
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

const lessonsPath = (sectionId: string) => `/sections/${sectionId}/lessons`;

export async function fetchLessons(
	sectionId: string,
	params?: CursorSearchPaginationParams,
) {
	const { data } = await axiosInstance.get<IPaginatedResponse<ILesson>>(
		lessonsPath(sectionId),
		{ params },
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

export async function fetchResources(
	courseId: string,
	params?: CursorPaginationParams,
) {
	const { data } = await axiosInstance.get<IPaginatedResponse<IResource>>(
		`/courses/${courseId}/resources`,
		{ params },
	);
	return data;
}

export async function createResource(
	courseId: string,
	data: ICreateResourcePayload,
) {
	const response = await axiosInstance.post<IResource>(
		`/courses/${courseId}/resources`,
		data,
	);
	return response.data;
}

export async function updateResource(id: string, data: IUpdateResourcePayload) {
	const response = await axiosInstance.patch<IResource>(
		`/resources/${id}`,
		data,
	);
	return response.data;
}

export async function deleteResource(id: string) {
	await axiosInstance.delete(`/resources/${id}`);
}

export async function reorderResources(
	courseId: string,
	orders: { id: number; order: number }[],
) {
	const response = await axiosInstance.patch<{ success: boolean }>(
		`/courses/${courseId}/resources/reorder`,
		{ orders },
	);
	return response.data;
}

const sectionResourcesPath = (sectionId: string) =>
	`/sections/${sectionId}/resources`;

export async function fetchSectionResources(
	sectionId: string,
	params?: CursorPaginationParams,
) {
	const { data } = await axiosInstance.get<IPaginatedResponse<IResource>>(
		sectionResourcesPath(sectionId),
		{ params },
	);
	return data;
}

export async function createSectionResource(
	sectionId: string,
	data: ICreateResourcePayload,
) {
	const response = await axiosInstance.post<IResource>(
		sectionResourcesPath(sectionId),
		data,
	);
	return response.data;
}

const studentResourcesPath = (studentId: string, courseId: string) =>
	`/students/${studentId}/resources?courseId=${courseId}`;

export async function fetchStudentResources(
	studentId: string,
	courseId: string,
	params?: CursorPaginationParams,
) {
	const { data } = await axiosInstance.get<IPaginatedResponse<IResource>>(
		studentResourcesPath(studentId, courseId),
		{ params },
	);
	return data;
}

export async function createStudentResource(
	studentId: string,
	courseId: string,
	data: ICreateResourcePayload,
) {
	const response = await axiosInstance.post<IResource>(
		studentResourcesPath(studentId, courseId),
		data,
	);
	return response.data;
}

export const fetchCourseWishlists = async (
	courseId: string,
	params?: CursorPaginationParams,
) => {
	const { data } = await axiosInstance.get<IPaginatedResponse<IWishlist>>(
		`/courses/${courseId}/wishlists`,
		{ params },
	);
	return data;
};

const reviewsPath = (courseId: string) => `/courses/${courseId}/reviews`;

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
		reviewsPath(courseId),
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

const announcementsPath = (courseId: string) =>
	`/courses/${courseId}/announcements`;

export async function fetchCourseStudents(
	courseId: string,
	params?: CursorPaginationParams,
) {
	const { data } = await axiosInstance.get<
		IPaginatedResponse<{ id: string; name: string; email: string }>
	>(`/courses/${courseId}/students`, {
		params: { limit: 100, ...params },
	});
	return data;
}

export async function fetchCourseAnnouncements(
	courseId: string,
	params?: CursorPaginationParams,
): Promise<IPaginatedResponse<IAnnouncement>> {
	const { data } = await axiosInstance.get<IPaginatedResponse<IAnnouncement>>(
		announcementsPath(courseId),
		{ params },
	);
	return data;
}

export async function createAnnouncement(
	courseId: string,
	payload: ICreateAnnouncementPayload,
): Promise<IAnnouncement> {
	const { data } = await axiosInstance.post<IAnnouncement>(
		announcementsPath(courseId),
		payload,
	);
	return data;
}

export async function updateAnnouncement(
	courseId: string,
	id: string,
	payload: IUpdateAnnouncementPayload,
): Promise<IAnnouncement> {
	const { data } = await axiosInstance.patch<IAnnouncement>(
		`${announcementsPath(courseId)}/${id}`,
		payload,
	);
	return data;
}

export async function deleteAnnouncement(
	courseId: string,
	id: string,
): Promise<void> {
	await axiosInstance.delete(`${announcementsPath(courseId)}/${id}`);
}

const sectionAnnouncementsPath = (sectionId: string) =>
	`/sections/${sectionId}/announcements`;

export async function fetchSectionAnnouncements(
	sectionId: string,
	params?: CursorPaginationParams,
): Promise<IPaginatedResponse<IAnnouncement>> {
	const { data } = await axiosInstance.get<IPaginatedResponse<IAnnouncement>>(
		sectionAnnouncementsPath(sectionId),
		{ params },
	);
	return data;
}

export async function createSectionAnnouncement(
	sectionId: string,
	payload: ICreateAnnouncementPayload,
): Promise<IAnnouncement> {
	const { data } = await axiosInstance.post<IAnnouncement>(
		sectionAnnouncementsPath(sectionId),
		payload,
	);
	return data;
}
