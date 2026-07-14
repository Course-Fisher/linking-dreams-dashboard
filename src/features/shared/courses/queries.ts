import { queryOptions } from "@tanstack/react-query";
import { courseStudentsKeys } from "./constants";
import { fetchCourseStudents } from "./services";

export const getCourseStudentsOptions = (courseId: string) =>
	queryOptions({
		queryKey: courseStudentsKeys.list(courseId),
		queryFn: () => fetchCourseStudents(courseId),
		enabled: courseId.length > 0,
		staleTime: 5 * 60 * 1000,
	});
