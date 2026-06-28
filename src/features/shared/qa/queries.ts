import { queryOptions } from "@tanstack/react-query";
import { qaKeys } from "./constants";
import { getCourseQuestions, getQuestion, type QaListParams } from "./services";

export const getCourseQuestionsOptions = (
	courseId: string,
	params?: QaListParams,
) =>
	queryOptions({
		queryKey: qaKeys.listByCourse(courseId, params),
		queryFn: () => getCourseQuestions(courseId, params),
	});

export const getQuestionOptions = (id: string) =>
	queryOptions({
		queryKey: qaKeys.detail(id),
		queryFn: () => getQuestion(id),
		enabled: id.length > 0,
	});
