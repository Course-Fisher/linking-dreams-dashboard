import { keepPreviousData, queryOptions } from "@tanstack/react-query";
import type { Persona } from "#/lib/persona";
import {
	courseReviewsKeys,
	courseScheduleKeys,
	courseStudentsKeys,
} from "./constants";
import {
	type CourseReviewsParams,
	type CourseStudentsParams,
	fetchCourseReviews,
	fetchCourseSchedule,
	fetchCourseStudents,
} from "./services";

export const getCourseStudentsOptions = (
	persona: Persona,
	courseId: string,
	params?: CourseStudentsParams,
) =>
	queryOptions({
		queryKey: [...courseStudentsKeys.list(courseId, params), persona],
		queryFn: () => fetchCourseStudents(persona, courseId, params),
		enabled: courseId.length > 0,
		staleTime: 5 * 60 * 1000,
		placeholderData: keepPreviousData,
	});

export const getCourseReviewsOptions = (
	courseId: string,
	params?: CourseReviewsParams,
) =>
	queryOptions({
		queryKey: courseReviewsKeys.list(courseId, params),
		queryFn: () => fetchCourseReviews(courseId, params),
		enabled: courseId.length > 0,
		staleTime: 5 * 60 * 1000,
		placeholderData: keepPreviousData,
	});

export const getCourseScheduleOptions = (courseId: string) =>
	queryOptions({
		queryKey: courseScheduleKeys.detail(courseId),
		queryFn: () => fetchCourseSchedule(courseId),
		enabled: courseId.length > 0,
		staleTime: 5 * 60 * 1000,
	});
