import { axiosInstance } from "#/lib/api-client";
import type { IPaginatedResponse } from "#/types";
import type { ISection } from "./types";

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
