import { axiosInstance } from "#/lib/api-client";
import type { IPaginatedResponse } from "#/types";
import type {
	ISection,
	ISectionStudentsResponse,
	SectionStudentsParams,
} from "./types";

/**
 * The section list is served from a persona-prefixed endpoint. Shared entity
 * forms/lists (which don't know the caller persona) resolve `kind` from the
 * active organization and pass it here.
 */
export type OrganizationKind = "platform" | "instructor";

export async function fetchCourseSections(
	courseId: string,
	kind: OrganizationKind,
) {
	const prefix = kind === "platform" ? "admin" : "instructor";
	const { data } = await axiosInstance.get<IPaginatedResponse<ISection>>(
		`/${prefix}/courses/${courseId}/sections`,
		{ params: { limit: 100 } },
	);
	return data;
}

/**
 * The enrolled students of a section (staff-only). Page-based, searchable.
 * Backs the per-section Students roster tab.
 */
export async function fetchSectionStudents(
	sectionId: string,
	params?: SectionStudentsParams,
) {
	const { data } = await axiosInstance.get<ISectionStudentsResponse>(
		`/sections/${sectionId}/students`,
		{ params: { limit: 10, page: 1, ...params } },
	);
	return data;
}
