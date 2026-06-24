import { queryOptions } from "@tanstack/react-query";
import type { CursorSearchPaginationParams } from "#/types";
import { sectionsKeys } from "./constants";
import { fetchSections } from "./services";

export const getSectionsOptions = (
	isAdmin: boolean,
	courseId: string,
	params?: CursorSearchPaginationParams,
) =>
	queryOptions({
		queryKey: [
			...sectionsKeys.lists(courseId, params),
			isAdmin ? "admin" : "instructor",
		] as const,
		queryFn: () => fetchSections(isAdmin, courseId, params),
	});
