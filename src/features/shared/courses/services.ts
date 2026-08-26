import { axiosInstance } from "#/lib/api-client";
import { type Persona, personaPath } from "#/lib/persona";
import type {
	ICourseReviewsResponse,
	ICourseStudent,
	ICourseStudentsResponse,
} from "./types";

export interface CourseStudentsParams extends Record<string, unknown> {
	sectionId?: string;
	search?: string;
	page?: number;
	limit?: number;
}

export async function fetchCourseStudents(
	persona: Persona,
	courseId: string,
	params?: CourseStudentsParams,
): Promise<ICourseStudentsResponse> {
	const { data } = await axiosInstance.get<ICourseStudentsResponse>(
		personaPath(persona, `/courses/${courseId}/students`),
		{ params: { page: 1, limit: 10, ...params } },
	);
	return data;
}

export type { ICourseStudent };

export interface CourseReviewsParams extends Record<string, unknown> {
	rating?: number;
	page?: number;
	limit?: number;
}

export async function fetchCourseReviews(
	courseId: string,
	params?: CourseReviewsParams,
): Promise<ICourseReviewsResponse> {
	const { data } = await axiosInstance.get<ICourseReviewsResponse>(
		`/courses/${courseId}/reviews`,
		{ params: { page: 1, limit: 10, ...params } },
	);
	return data;
}

export interface ICourseSchedule {
	startTime?: string | null;
	endTime?: string | null;
	startHour?: string | null;
	endHour?: string | null;
}

export async function fetchCourseSchedule(persona: Persona, courseId: string) {
	const { data } = await axiosInstance.get<ICourseSchedule>(
		personaPath(persona, `/courses/${courseId}`),
	);
	return data;
}
