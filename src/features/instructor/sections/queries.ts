import { queryOptions } from "@tanstack/react-query";
import type { CursorSearchPaginationParams } from "#/types";
import { sectionsKeys } from "./constants";
import { fetchSections } from "./services";

export const getSectionsOptions = (
	courseId: string,
	params?: CursorSearchPaginationParams,
) =>
	queryOptions({
		queryKey: sectionsKeys.lists(courseId, params),
		queryFn: () => fetchSections(courseId, params),
	});
