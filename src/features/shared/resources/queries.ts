import type { CursorPaginationParams } from "#/types";
import { queryOptions } from "@tanstack/react-query";
import { resourcesKeys } from "./constants";
import { fetchResources } from "./services";

export const getResourcesOptions = (
  courseId: string,
  params?: CursorPaginationParams,
) =>
  queryOptions({
    queryKey: resourcesKeys.lists(courseId, params),
    queryFn: () => fetchResources(courseId, params),
  });
