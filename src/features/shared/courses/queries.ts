import { keepPreviousData, queryOptions } from "@tanstack/react-query";
import { courseReviewsKeys, courseStudentsKeys } from "./constants";
import {
	type CourseReviewsParams,
	type CourseStudentsParams,
	fetchCourseReviews,
	fetchCourseStudents,
} from "./services";

export const getCourseStudentsOptions = (
	courseId: string,
	params?: CourseStudentsParams,
) =>
	queryOptions({
		queryKey: courseStudentsKeys.list(courseId, params),
		queryFn: () => fetchCourseStudents(courseId, params),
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
