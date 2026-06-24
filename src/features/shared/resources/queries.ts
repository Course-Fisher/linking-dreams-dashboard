import { queryOptions } from "@tanstack/react-query";
import type { CursorPaginationParams } from "#/types";
import { resourcesKeys } from "./constants";
import { fetchResources } from "./services";

export const getResourcesOptions = (
	isAdmin: boolean,
	courseId: string,
	params?: CursorPaginationParams,
) =>
	queryOptions({
		queryKey: [
			...resourcesKeys.lists(courseId, params),
			isAdmin ? "admin" : "instructor",
		] as const,
		queryFn: () => fetchResources(isAdmin, courseId, params),
	});
