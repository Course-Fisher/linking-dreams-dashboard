import { keepPreviousData, queryOptions } from "@tanstack/react-query";
import { courseStudentsKeys } from "./constants";
import { type CourseStudentsParams, fetchCourseStudents } from "./services";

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
