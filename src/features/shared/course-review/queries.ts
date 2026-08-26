import { queryOptions } from "@tanstack/react-query";
import type { Persona } from "#/lib/persona";
import { courseReviewKeys } from "./constants";
import { fetchReviewThread } from "./services";

export const getReviewThreadOptions = (persona: Persona, courseId: string) =>
	queryOptions({
		queryKey: courseReviewKeys.thread(persona, courseId),
		queryFn: () => fetchReviewThread(persona, courseId),
	});
