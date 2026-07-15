import { queryOptions } from "@tanstack/react-query";
import type { CursorPaginationParams } from "#/types";
import { assignmentsKeys } from "./constants";
import { fetchLessonAssignments } from "./services";

export const getLessonAssignmentsOptions = (
	lessonId: string,
	params?: CursorPaginationParams,
) =>
	queryOptions({
		queryKey: assignmentsKeys.lessonLists(lessonId, params),
		queryFn: () => fetchLessonAssignments(lessonId, params),
		enabled: !!lessonId,
	});
