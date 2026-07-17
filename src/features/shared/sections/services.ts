import { axiosInstance } from "#/lib/api-client";
import type { IPaginatedResponse } from "#/types";
import type {
	ISection,
	ISectionStudentsResponse,
	SectionStudentsParams,
} from "./types";

/**
 * Active-organization kind. Shared entity forms/lists (which don't know the
 * caller persona) resolve it from the active organization and use it to gate
 * their section/lesson option queries until the org context is ready.
 */
export type OrganizationKind = "platform" | "instructor";

// `GET /courses/:courseId/sections` is a single shared route (no persona
// prefix); the backend gates it by permission and branches staff vs public
// internally. Both admin and instructor sessions hit the same URL.
export async function fetchCourseSections(courseId: string) {
	const { data } = await axiosInstance.get<IPaginatedResponse<ISection>>(
		`/courses/${courseId}/sections`,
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
