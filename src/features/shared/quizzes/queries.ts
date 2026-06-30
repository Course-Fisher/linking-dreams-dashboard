import { queryOptions } from "@tanstack/react-query";
import { quizzesKeys } from "./constants";
import { getCourseQuizzes, getQuiz } from "./services";

export const getCourseQuizzesOptions = (courseId: string) =>
	queryOptions({
		queryKey: quizzesKeys.listByCourse(courseId),
		queryFn: () => getCourseQuizzes(courseId),
	});

export const getQuizOptions = (id: string) =>
	queryOptions({
		queryKey: quizzesKeys.detail(id),
		queryFn: () => getQuiz(id),
		enabled: id.length > 0,
	});
