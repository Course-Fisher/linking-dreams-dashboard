import { keepPreviousData, queryOptions } from "@tanstack/react-query";
import { sectionOptionsKeys, sectionStudentsKeys } from "./constants";
import {
	fetchCourseSections,
	fetchSectionStudents,
	type OrganizationKind,
} from "./services";
import type { SectionStudentsParams } from "./types";

export const getCourseSectionsOptions = (
	courseId: string,
	kind?: OrganizationKind,
) =>
	queryOptions({
		queryKey: sectionOptionsKeys.list(courseId, kind),
		queryFn: () => fetchCourseSections(courseId, kind as OrganizationKind),
		enabled: !!kind && courseId.length > 0,
		staleTime: 5 * 60 * 1000,
	});

export const getSectionStudentsOptions = (
	sectionId: string,
	params?: SectionStudentsParams,
) =>
	queryOptions({
		queryKey: sectionStudentsKeys.list(sectionId, params),
		queryFn: () => fetchSectionStudents(sectionId, params),
		enabled: sectionId.length > 0,
		placeholderData: keepPreviousData,
	});
