import { queryOptions } from "@tanstack/react-query";
import type { CursorSearchPaginationParams } from "#/types";
import { lessonsKeys } from "./constants";
import { fetchLessons } from "./services";

export const getLessonsOptions = (
	isAdmin: boolean,
	sectionId: string,
	params?: CursorSearchPaginationParams,
) =>
	queryOptions({
		queryKey: [
			...lessonsKeys.lists(sectionId, params),
			isAdmin ? "admin" : "instructor",
		] as const,
		queryFn: () => fetchLessons(isAdmin, sectionId, params),
	});
