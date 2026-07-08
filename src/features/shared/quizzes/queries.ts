import { queryOptions } from "@tanstack/react-query";
import { quizzesKeys } from "./constants";
import { getCourseQuizzes, getQuiz, type QuizListParams } from "./services";

export const getCourseQuizzesOptions = (
	courseId: string,
	params?: QuizListParams,
) =>
	queryOptions({
		queryKey: quizzesKeys.listByCourse(courseId, params),
		queryFn: () => getCourseQuizzes(courseId, params),
	});

export const getQuizOptions = (id: string) =>
	queryOptions({
		queryKey: quizzesKeys.detail(id),
		queryFn: () => getQuiz(id),
		enabled: id.length > 0,
	});
