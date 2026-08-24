import { queryOptions } from "@tanstack/react-query";
import type { Persona } from "#/lib/persona";
import type { CursorPaginationParams } from "#/types";
import { assignmentsKeys } from "./constants";
import { fetchLessonAssignments } from "./services";

export const getLessonAssignmentsOptions = (
	persona: Persona,
	lessonId: string,
	params?: CursorPaginationParams,
) =>
	queryOptions({
		queryKey: assignmentsKeys.lessonLists(persona, lessonId, params),
		queryFn: () => fetchLessonAssignments(persona, lessonId, params),
		enabled: !!lessonId,
	});
