import type { CursorSearchPaginationParams } from "#/types";
import { queryOptions } from "@tanstack/react-query";
import { lessonsKeys } from "./constants";
import { fetchLessons } from "./services";

export const getLessonsOptions = (
  sectionId: string,
  params?: CursorSearchPaginationParams,
) =>
  queryOptions({
    queryKey: lessonsKeys.lists(sectionId, params),
    queryFn: () => fetchLessons(sectionId, params),
  });
